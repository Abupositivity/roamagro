const mongoose = require('mongoose');
const User = require('../models/User');
const Connection = require('../models/Connection');
const MarketplaceItem = require('../models/MarketplaceItem');
const CommunityPost = require('../models/CommunityPost');
const Notification = require('../models/Notification');
const asyncHandler = require('../middleware/asyncHandler');
const AppError = require('../utils/AppError');

const PUBLIC_USER_FIELDS = 'name profilePhoto bio state lga location language role createdAt';
const SEARCH_USER_FIELDS = 'name profilePhoto bio state lga location language role';

const DEFAULT_PAGE = 1;
const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_NUMBER = 1000000;
const MAX_PAGE_SIZE = 50;
const MAX_SEARCH_LENGTH = 100;

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const validateUserId = (id) => {
    if (!mongoose.isValidObjectId(id)) {
        throw new AppError('Invalid user ID.', 400);
    }
};

const parsePaginationValue = (
    value,
    defaultValue,
    max,
    field
) => {
    if (value === undefined) {
        return defaultValue;
    }

    if (
        typeof value !== 'string' ||
        !/^\d+$/.test(value)
    ) {
        throw new AppError(
            `${field} must be an integer between 1 and ${max}.`,
            400
        );
    }

    const number = Number(value);

    if (
        !Number.isSafeInteger(number) ||
        number < 1 ||
        number > max
    ) {
        throw new AppError(
            `${field} must be an integer between 1 and ${max}.`,
            400
        );
    }

    return number;
};

const getPagination = (query) => {
    const page = parsePaginationValue(
        query.page,
        DEFAULT_PAGE,
        MAX_PAGE_NUMBER,
        'Page'
    );

    const limit = parsePaginationValue(
        query.limit,
        DEFAULT_PAGE_SIZE,
        MAX_PAGE_SIZE,
        'Limit'
    );

    return {
        page,
        limit,
        skip: (page - 1) * limit
    };
};

const getTotalPages = (total, limit) => Math.ceil(total / limit);

const getPaginationResponse = (data, total, page, limit) => {
    const totalPages = getTotalPages(total, limit);

    return {
        success: true,
        count: data.length,
        total,
        page,
        limit,
        totalPages,
        hasMore: page < totalPages,
        data
    };
};

const getConnectionFilter = (userId, otherUserId) => ({
    $or: [
        { requester: userId, recipient: otherUserId },
        { requester: otherUserId, recipient: userId }
    ]
});

const getAcceptedConnectionsFilter = (userId) => ({
    $or: [
        {
            requester: userId,
            status: 'accepted'
        },
        {
            recipient: userId,
            status: 'accepted'
        }
    ]
});

const normalizeConnectionStatus = (connection, currentUserId) => {
    if (!connection) return 'none';

    const currentId = String(currentUserId);
    const requesterId = String(connection.requester);
    const recipientId = String(connection.recipient);

    if (connection.status === 'accepted') return 'connected';

    if (requesterId === currentId) return 'outgoing_pending';
    if (recipientId === currentId) return 'incoming_pending';

    return 'none';
};

const createNotificationSafely = async ({
    sender,
    recipient,
    type,
    title,
    message,
    link
}) => {
    try {
        await Notification.create({
            sender,
            recipient,
            type,
            title,
            message,
            link
        });
    } catch (error) {
        console.error(
            'Failed to create connection notification:',
            error.message
        );
    }
};

const getActiveUser = async (userId) => {
    return User.findOne({
        _id: userId,
        accountStatus: 'active'
    })
        .select('_id')
        .lean();
};

exports.searchUsers = asyncHandler(async (req, res) => {
    const currentUserId = req.user._id;

    const rawSearchTerm =
        req.query.search ||
        req.query.q ||
        req.query.query ||
        '';

    if (typeof rawSearchTerm !== 'string') {
        throw new AppError('Search must be a string.', 400);
    }

    const searchTerm = rawSearchTerm.trim();

    const { page, limit, skip } = getPagination(req.query);

    if (searchTerm.length > MAX_SEARCH_LENGTH) {
        throw new AppError(
            `Search term cannot exceed ${MAX_SEARCH_LENGTH} characters.`,
            400
        );
    }

    if (searchTerm.length < 2) {
        return res.status(200).json(
            getPaginationResponse([], 0, page, limit)
        );
    }

    const searchRegex = new RegExp(
        escapeRegex(searchTerm),
        'i'
    );

    const filter = {
        _id: { $ne: currentUserId },
        accountStatus: 'active',
        $or: [
            { name: searchRegex },
            { email: searchRegex },
            { state: searchRegex },
            { lga: searchRegex },
            { location: searchRegex }
        ]
    };

    const [users, total] = await Promise.all([
        User.find(filter)
            .select(SEARCH_USER_FIELDS)
            .sort({ name: 1, _id: 1 })
            .skip(skip)
            .limit(limit)
            .lean(),

        User.countDocuments(filter)
    ]);

    const userIds = users.map((user) => user._id);

    const connections = userIds.length
        ? await Connection.find({
            $or: [
                {
                    requester: currentUserId,
                    recipient: { $in: userIds }
                },
                {
                    requester: { $in: userIds },
                    recipient: currentUserId
                }
            ]
        })
            .select('requester recipient status')
            .lean()
        : [];

    const connectionMap = new Map();

    connections.forEach((connection) => {
        const otherUserId = String(
            String(connection.requester) === String(currentUserId)
                ? connection.recipient
                : connection.requester
        );

        connectionMap.set(otherUserId, connection);
    });

    const data = users.map((user) => {
        const connection = connectionMap.get(String(user._id));

        return {
            ...user,
            connectionStatus: normalizeConnectionStatus(
                connection,
                currentUserId
            ),
            connectionId: connection ? connection._id : null
        };
    });

    return res.status(200).json(
        getPaginationResponse(data, total, page, limit)
    );
});

exports.discoverUsers = asyncHandler(async (req, res) => {
    const currentUser = req.user;
    const currentUserId = currentUser._id;

    const { page, limit, skip } = getPagination(req.query);

    const existingConnections = await Connection.find({
        $or: [
            { requester: currentUserId },
            { recipient: currentUserId }
        ]
    })
        .select('requester recipient -_id')
        .lean();

    const excludedIds = new Set([String(currentUserId)]);

    existingConnections.forEach((connection) => {
        excludedIds.add(String(connection.requester));
        excludedIds.add(String(connection.recipient));
    });

    const filter = {
        _id: {
            $nin: Array.from(excludedIds).map(
                (id) => new mongoose.Types.ObjectId(id)
            )
        },
        accountStatus: 'active'
    };

    const [users, total] = await Promise.all([
        User.find(filter)
            .select(SEARCH_USER_FIELDS)
            .sort({ createdAt: -1, _id: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),

        User.countDocuments(filter)
    ]);

    const scoreUser = (user) => {
        let score = 0;

        if (
            currentUser.state &&
            user.state &&
            currentUser.state.toLowerCase() === user.state.toLowerCase()
        ) {
            score += 3;
        }

        if (
            currentUser.lga &&
            user.lga &&
            currentUser.lga.toLowerCase() === user.lga.toLowerCase()
        ) {
            score += 2;
        }

        if (currentUser.role && user.role === currentUser.role) {
            score += 1;
        }

        return score;
    };

    const data = users
        .map((user) => ({
            ...user,
            connectionStatus: 'none',
            connectionId: null,
            recommendationScore: scoreUser(user)
        }))
        .sort((a, b) => b.recommendationScore - a.recommendationScore)
        .map(({ recommendationScore, ...user }) => user);

    return res.status(200).json(
        getPaginationResponse(data, total, page, limit)
    );
});

exports.getPublicProfile = asyncHandler(async (req, res) => {
    const { userId } = req.params;

    validateUserId(userId);

    const currentUserId = String(req.user._id);
    const isSelf = currentUserId === String(userId);

    const user = await User.findOne({
        _id: userId,
        accountStatus: 'active'
    })
        .select(PUBLIC_USER_FIELDS)
        .lean();

    if (!user) {
        throw new AppError('User not found.', 404);
    }

    const connectionsFilter = getAcceptedConnectionsFilter(userId);

    const marketplaceFilter = {
        user: userId,
        available: true
    };

    const communityFilter = {
        user: userId,
        status: 'Active'
    };

    if (isSelf) {
        const [
            connectionsCount,
            marketplaceCount,
            communityCount
        ] = await Promise.all([
            Connection.countDocuments(connectionsFilter),
            MarketplaceItem.countDocuments(marketplaceFilter),
            CommunityPost.countDocuments(communityFilter)
        ]);

        return res.status(200).json({
            success: true,
            data: {
                user,
                stats: {
                    connections: connectionsCount,
                    marketplaceListings: marketplaceCount,
                    communityPosts: communityCount
                },
                connectionStatus: 'self',
                connectionId: null
            }
        });
    }

    const [
        connection,
        connectionsCount,
        marketplaceListings,
        communityPosts,
        marketplaceCount,
        communityCount
    ] = await Promise.all([
        Connection.findOne(
            getConnectionFilter(currentUserId, userId)
        )
            .select('requester recipient status')
            .lean(),

        Connection.countDocuments(connectionsFilter),

        MarketplaceItem.find(marketplaceFilter)
            .sort({ createdAt: -1, _id: -1 })
            .limit(3)
            .lean(),

        CommunityPost.find(communityFilter)
            .sort({ createdAt: -1, _id: -1 })
            .limit(3)
            .lean(),

        MarketplaceItem.countDocuments(marketplaceFilter),

        CommunityPost.countDocuments(communityFilter)
    ]);

    return res.status(200).json({
        success: true,
        data: {
            user,
            stats: {
                connections: connectionsCount,
                marketplaceListings: marketplaceCount,
                communityPosts: communityCount
            },
            marketplaceListings,
            communityPosts,
            connectionStatus: normalizeConnectionStatus(
                connection,
                currentUserId
            ),
            connectionId: connection ? connection._id : null
        }
    });
});

exports.getConnectionStatus = asyncHandler(async (req, res) => {
    const { userId } = req.params;

    validateUserId(userId);

    const currentUserId = String(req.user._id);

    if (currentUserId === String(userId)) {
        return res.status(200).json({
            success: true,
            data: {
                connectionStatus: 'self',
                connectionId: null
            }
        });
    }

    const otherUser = await getActiveUser(userId);

    if (!otherUser) {
        throw new AppError('User not found.', 404);
    }

    const connection = await Connection.findOne(
        getConnectionFilter(currentUserId, userId)
    )
        .select('requester recipient status')
        .lean();

    return res.status(200).json({
        success: true,
        data: {
            connectionStatus: normalizeConnectionStatus(
                connection,
                currentUserId
            ),
            connectionId: connection ? connection._id : null
        }
    });
});

exports.sendConnectionRequest = asyncHandler(async (req, res) => {
    const { userId } = req.params;
    const currentUserId = req.user._id;

    validateUserId(userId);

    if (String(currentUserId) === String(userId)) {
        throw new AppError(
            'You cannot send a connection request to yourself.',
            400
        );
    }

    const recipient = await getActiveUser(userId);

    if (!recipient) {
        throw new AppError(
            'User not found or account is unavailable.',
            404
        );
    }

    const existingConnection = await Connection.findOne(
        getConnectionFilter(currentUserId, userId)
    );

    if (existingConnection) {
        if (existingConnection.status === 'accepted') {
            throw new AppError(
                'You are already connected with this user.',
                409
            );
        }

        if (String(existingConnection.requester) === String(currentUserId)) {
            throw new AppError(
                'You have already sent a connection request.',
                409
            );
        }

        throw new AppError(
            'This user has already sent you a connection request.',
            409
        );
    }

    let connection;

    try {
        connection = await Connection.create({
            requester: currentUserId,
            recipient: userId,
            status: 'pending'
        });
    } catch (error) {
        if (error.code === 11000) {
            throw new AppError(
                'A connection request already exists.',
                409
            );
        }

        throw error;
    }

    await createNotificationSafely({
        sender: currentUserId,
        recipient: userId,
        type: 'connection_request',
        title: 'New connection request',
        message: `${req.user.name || 'A user'} sent you a connection request.`,
        link: '/connections'
    });

    const populatedConnection = await Connection.findById(connection._id)
        .populate('requester', PUBLIC_USER_FIELDS)
        .populate('recipient', PUBLIC_USER_FIELDS);

    return res.status(201).json({
        success: true,
        message: 'Connection request sent successfully.',
        data: populatedConnection
    });
});

exports.acceptConnectionRequest = asyncHandler(async (req, res) => {
    const { userId } = req.params;
    const currentUserId = req.user._id;

    validateUserId(userId);

    const requester = await getActiveUser(userId);

    if (!requester) {
        throw new AppError(
            'User not found or account is unavailable.',
            404
        );
    }

    const connection = await Connection.findOneAndUpdate(
        {
            requester: userId,
            recipient: currentUserId,
            status: 'pending'
        },
        { status: 'accepted' },
        { new: true, runValidators: true }
    )
        .populate('requester', PUBLIC_USER_FIELDS)
        .populate('recipient', PUBLIC_USER_FIELDS);

    if (!connection) {
        throw new AppError(
            'Pending connection request not found.',
            404
        );
    }

    await createNotificationSafely({
        sender: currentUserId,
        recipient: userId,
        type: 'connection_accepted',
        title: 'Connection request accepted',
        message: `${req.user.name || 'A user'} accepted your connection request.`,
        link: '/connections'
    });

    return res.status(200).json({
        success: true,
        message: 'Connection request accepted.',
        data: connection
    });
});

exports.declineConnectionRequest = asyncHandler(async (req, res) => {
    const { userId } = req.params;
    const currentUserId = req.user._id;

    validateUserId(userId);

    const connection = await Connection.findOneAndDelete({
        requester: userId,
        recipient: currentUserId,
        status: 'pending'
    });

    if (!connection) {
        throw new AppError(
            'Pending connection request not found.',
            404
        );
    }

    await createNotificationSafely({
        sender: currentUserId,
        recipient: userId,
        type: 'connection_rejected',
        title: 'Connection request declined',
        message: `${req.user.name || 'A user'} declined your connection request.`,
        link: '/connections'
    });

    return res.status(200).json({
        success: true,
        message: 'Connection request declined.'
    });
});

exports.cancelConnectionRequest = asyncHandler(async (req, res) => {
    const { userId } = req.params;
    const currentUserId = req.user._id;

    validateUserId(userId);

    const connection = await Connection.findOneAndDelete({
        requester: currentUserId,
        recipient: userId,
        status: 'pending'
    });

    if (!connection) {
        throw new AppError(
            'Outgoing connection request not found.',
            404
        );
    }

    return res.status(200).json({
        success: true,
        message: 'Connection request cancelled.'
    });
});

exports.removeConnection = asyncHandler(async (req, res) => {
    const { userId } = req.params;
    const currentUserId = req.user._id;

    validateUserId(userId);

    if (String(currentUserId) === String(userId)) {
        throw new AppError('Invalid connection.', 400);
    }

    const connection = await Connection.findOneAndDelete({
        ...getConnectionFilter(currentUserId, userId),
        status: 'accepted'
    });

    if (!connection) {
        throw new AppError('Connection not found.', 404);
    }

    return res.status(200).json({
        success: true,
        message: 'Connection removed successfully.'
    });
});

exports.getConnections = asyncHandler(async (req, res) => {
    const currentUserId = req.user._id;

    const { page, limit, skip } = getPagination(req.query);

    const filter = getAcceptedConnectionsFilter(currentUserId);

    const [connections, total] = await Promise.all([
        Connection.find(filter)
            .select('requester recipient')
            .populate({
                path: 'requester',
                select: PUBLIC_USER_FIELDS,
                match: { accountStatus: 'active' }
            })
            .populate({
                path: 'recipient',
                select: PUBLIC_USER_FIELDS,
                match: { accountStatus: 'active' }
            })
            .sort({ updatedAt: -1, _id: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),

        Connection.countDocuments(filter)
    ]);

    const data = connections
        .map((connection) => {
            const requester = connection.requester;
            const recipient = connection.recipient;

            if (!requester || !recipient) {
                return null;
            }

            const user = String(requester._id) === String(currentUserId)
                ? recipient
                : requester;

            return {
                user,
                connectionStatus: 'connected',
                connectionId: connection._id
            };
        })
        .filter(Boolean);

    return res.status(200).json(
        getPaginationResponse(data, total, page, limit)
    );
});

exports.getIncomingRequests = asyncHandler(async (req, res) => {
    const currentUserId = req.user._id;

    const { page, limit, skip } = getPagination(req.query);

    const filter = {
        recipient: currentUserId,
        status: 'pending'
    };

    const [connections, total] = await Promise.all([
        Connection.find(filter)
            .select('requester')
            .populate({
                path: 'requester',
                select: PUBLIC_USER_FIELDS,
                match: { accountStatus: 'active' }
            })
            .sort({ createdAt: -1, _id: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),

        Connection.countDocuments(filter)
    ]);

    const data = connections
        .filter((connection) => Boolean(connection.requester))
        .map((connection) => ({
            user: connection.requester,
            connectionStatus: 'incoming_pending',
            connectionId: connection._id
        }));

    return res.status(200).json(
        getPaginationResponse(data, total, page, limit)
    );
});

exports.getOutgoingRequests = asyncHandler(async (req, res) => {
    const currentUserId = req.user._id;

    const { page, limit, skip } = getPagination(req.query);

    const filter = {
        requester: currentUserId,
        status: 'pending'
    };

    const [connections, total] = await Promise.all([
        Connection.find(filter)
            .select('recipient')
            .populate({
                path: 'recipient',
                select: PUBLIC_USER_FIELDS,
                match: { accountStatus: 'active' }
            })
            .sort({ createdAt: -1, _id: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),

        Connection.countDocuments(filter)
    ]);

    const data = connections
        .filter((connection) => Boolean(connection.recipient))
        .map((connection) => ({
            user: connection.recipient,
            connectionStatus: 'outgoing_pending',
            connectionId: connection._id
        }));

    return res.status(200).json(
        getPaginationResponse(data, total, page, limit)
    );
});