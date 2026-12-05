import React, { useState } from 'react';

import {
    Avatar,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    Divider,
    Stack,
    Typography,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Alert
} from '@mui/material';

import {
    Brightness4,
    Language,
    Person,
    Info,
    Email,
    Edit,
    ArrowForward,
    VerifiedUser,
    Badge,
    Security,
    DeleteForever,
    WorkspacePremiumOutlined
} from '@mui/icons-material';

import { useSelector, useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import ThemeSwitcher from '../components/ThemeSwitcher';
import LanguageSwitcher from '../components/LanguageSwitcher';
import PageLayout from '../components/layout/PageLayout';
import { deleteAccount } from '../redux/actions/authActions';

const getRoleLabel = (role) => {
    const labels = {
        farmer: 'Farmer',
        buyer: 'Buyer',
        extension_officer: 'Extension Officer',
        admin: 'Administrator'
    };

    return labels[role] || 'Farmer';
};

const Settings = ({ darkMode, setDarkMode }) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const { user } = useSelector((state) => state.auth);

    const [deleteOpen, setDeleteOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState('');

    const initials = user?.name
        ?.split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('') || 'R';

    const roleLabel = getRoleLabel(user?.role);

    const handleDeleteAccount = async () => {
        setDeleteError('');
        setDeleting(true);

        try {
            const result = await dispatch(deleteAccount());

            if (!result?.success) {
                setDeleteError(
                    result?.message ||
                    t('Unable to delete your account.')
                );
                return;
            }

            setDeleteOpen(false);
            navigate('/login', { replace: true });
        } catch (error) {
            setDeleteError(
                error?.message ||
                t('Unable to delete your account.')
            );
        } finally {
            setDeleting(false);
        }
    };

    return (
        <PageLayout>
            <Box
                sx={{
                    maxWidth: 760,
                    mx: 'auto',
                    px: { xs: 1.5, sm: 2 },
                    pb: { xs: 8, sm: 5 }
                }}
            >
                <Stack spacing={3}>
                    {/* PAGE HEADER */}
                    <Box>
                        <Typography
                            variant="h4"
                            fontWeight={800}
                            sx={{
                                fontSize: {
                                    xs: '1.8rem',
                                    sm: '2.2rem'
                                }
                            }}
                        >
                            {t('Settings')}
                        </Typography>

                        <Typography
                            color="text.secondary"
                            sx={{ mt: 0.5 }}
                        >
                            {t(
                                'Customize your RoamAgro experience.'
                            )}
                        </Typography>
                    </Box>

                    {/* USER PROFILE CARD */}
                    <Card
                        elevation={1}
                        sx={{
                            borderRadius: 4,
                            overflow: 'hidden'
                        }}
                    >
                        <CardContent
                            sx={{ p: { xs: 2, sm: 3 } }}
                        >
                            <Stack
                                direction={{
                                    xs: 'column',
                                    sm: 'row'
                                }}
                                spacing={2}
                                alignItems={{
                                    xs: 'stretch',
                                    sm: 'center'
                                }}
                            >
                                <Stack
                                    direction="row"
                                    spacing={2}
                                    alignItems="center"
                                    sx={{
                                        flexGrow: 1,
                                        minWidth: 0
                                    }}
                                >
                                    <Avatar
                                        src={
                                            user?.profilePhoto ||
                                            undefined
                                        }
                                        sx={{
                                            width: {
                                                xs: 58,
                                                sm: 68
                                            },
                                            height: {
                                                xs: 58,
                                                sm: 68
                                            },
                                            bgcolor: 'primary.main',
                                            fontWeight: 700,
                                            fontSize: {
                                                xs: 22,
                                                sm: 26
                                            }
                                        }}
                                    >
                                        {!user?.profilePhoto &&
                                            initials}
                                    </Avatar>

                                    <Box
                                        sx={{
                                            minWidth: 0,
                                            flexGrow: 1
                                        }}
                                    >
                                        <Typography
                                            variant="h6"
                                            fontWeight={800}
                                            sx={{
                                                wordBreak: 'break-word'
                                            }}
                                        >
                                            {user?.name ||
                                                t('RoamAgro User')}
                                        </Typography>

                                        <Stack
                                            direction="row"
                                            spacing={1}
                                            alignItems="center"
                                            sx={{
                                                mt: 0.5,
                                                minWidth: 0
                                            }}
                                        >
                                            <Email
                                                fontSize="small"
                                                color="action"
                                            />

                                            <Typography
                                                variant="body2"
                                                color="text.secondary"
                                                sx={{
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap'
                                                }}
                                            >
                                                {user?.email || ''}
                                            </Typography>
                                        </Stack>

                                        <Stack
                                            direction="row"
                                            spacing={1}
                                            flexWrap="wrap"
                                            useFlexGap
                                            sx={{ mt: 1 }}
                                        >
                                            <Chip
                                                icon={<Badge />}
                                                label={t(roleLabel)}
                                                size="small"
                                                color="success"
                                                variant="outlined"
                                            />

                                            {user?.isVerified && (
                                                <Chip
                                                    icon={
                                                        <VerifiedUser />
                                                    }
                                                    label={t('Verified')}
                                                    size="small"
                                                    color="success"
                                                    variant="outlined"
                                                />
                                            )}
                                        </Stack>
                                    </Box>
                                </Stack>

                                <Stack
                                    direction={{
                                        xs: 'column',
                                        sm: 'row'
                                    }}
                                    spacing={1}
                                    sx={{
                                        width: {
                                            xs: '100%',
                                            sm: 'auto'
                                        }
                                    }}
                                >
                                    <Button
                                        variant="outlined"
                                        startIcon={<Person />}
                                        endIcon={<ArrowForward />}
                                        onClick={() =>
                                            navigate('/profile')
                                        }
                                        sx={{
                                            borderRadius: 2.5,
                                            width: {
                                                xs: '100%',
                                                sm: 'auto'
                                            }
                                        }}
                                    >
                                        {t('View Profile')}
                                    </Button>
                                </Stack>
                            </Stack>
                        </CardContent>
                    </Card>

                    {/* ACCOUNT */}
                    <Card
                        elevation={1}
                        sx={{ borderRadius: 4 }}
                    >
                        <CardContent
                            sx={{ p: { xs: 2, sm: 3 } }}
                        >
                            <Stack
                                direction="row"
                                spacing={1.5}
                                alignItems="center"
                                mb={2}
                            >
                                <Person color="primary" />

                                <Box>
                                    <Typography
                                        variant="h6"
                                        fontWeight={800}
                                    >
                                        {t('Account')}
                                    </Typography>

                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        sx={{ mt: 0.25 }}
                                    >
                                        {t(
                                            'Manage your personal account information.'
                                        )}
                                    </Typography>
                                </Box>
                            </Stack>

                            <Divider sx={{ mb: 2.5 }} />

                            <Stack spacing={2}>
                                <Stack
                                    direction={{
                                        xs: 'column',
                                        sm: 'row'
                                    }}
                                    spacing={{
                                        xs: 1,
                                        sm: 2
                                    }}
                                    justifyContent="space-between"
                                    alignItems={{
                                        xs: 'stretch',
                                        sm: 'center'
                                    }}
                                >
                                    <Box>
                                        <Typography fontWeight={700}>
                                            {t('Profile Information')}
                                        </Typography>

                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                        >
                                            {t(
                                                'Update your name, photo, bio, contact and location information.'
                                            )}
                                        </Typography>
                                    </Box>

                                    <Button
                                        variant="outlined"
                                        startIcon={<Edit />}
                                        onClick={() =>
                                            navigate('/profile')
                                        }
                                        sx={{
                                            borderRadius: 2.5,
                                            minWidth: {
                                                xs: '100%',
                                                sm: 150
                                            }
                                        }}
                                    >
                                        {t('Edit Profile')}
                                    </Button>
                                </Stack>
                            </Stack>
                        </CardContent>
                    </Card>

                    {/* SUBSCRIPTION - COMMIT 8.1 */}
                    <Card
                        elevation={1}
                        sx={{ borderRadius: 4 }}
                    >
                        <CardContent
                            sx={{ p: { xs: 2, sm: 3 } }}
                        >
                            <Stack
                                direction="row"
                                spacing={1.5}
                                alignItems="center"
                                mb={2}
                            >
                                <WorkspacePremiumOutlined
                                    color="primary"
                                />

                                <Box>
                                    <Typography
                                        variant="h6"
                                        fontWeight={800}
                                    >
                                        {t('My Subscription')}
                                    </Typography>

                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        sx={{ mt: 0.25 }}
                                    >
                                        {t(
                                            'View your plan, usage limits and Premium benefits.'
                                        )}
                                    </Typography>
                                </Box>
                            </Stack>

                            <Divider sx={{ mb: 2.5 }} />

                            <Stack
                                direction={{
                                    xs: 'column',
                                    sm: 'row'
                                }}
                                spacing={2}
                                justifyContent="space-between"
                                alignItems={{
                                    xs: 'stretch',
                                    sm: 'center'
                                }}
                            >
                                <Box>
                                    <Typography fontWeight={700}>
                                        {t('Subscription and Usage')}
                                    </Typography>

                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        {t(
                                            'Check your current plan, Farm Project and Marketplace limits, and available Premium features.'
                                        )}
                                    </Typography>
                                </Box>

                                <Button
                                    variant="outlined"
                                    startIcon={
                                        <WorkspacePremiumOutlined />
                                    }
                                    endIcon={<ArrowForward />}
                                    onClick={() =>
                                        navigate('/subscription')
                                    }
                                    sx={{
                                        borderRadius: 2.5,
                                        flexShrink: 0,
                                        width: {
                                            xs: '100%',
                                            sm: 'auto'
                                        }
                                    }}
                                >
                                    {t('View My Plan')}
                                </Button>
                            </Stack>
                        </CardContent>
                    </Card>

                    {/* APPEARANCE */}
                    <Card
                        elevation={1}
                        sx={{ borderRadius: 4 }}
                    >
                        <CardContent
                            sx={{ p: { xs: 2, sm: 3 } }}
                        >
                            <Stack
                                direction="row"
                                spacing={1.5}
                                alignItems="center"
                                mb={2}
                            >
                                <Brightness4 color="primary" />

                                <Box>
                                    <Typography
                                        variant="h6"
                                        fontWeight={800}
                                    >
                                        {t('Appearance')}
                                    </Typography>

                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        sx={{ mt: 0.25 }}
                                    >
                                        {t(
                                            'Choose how RoamAgro looks on your device.'
                                        )}
                                    </Typography>
                                </Box>
                            </Stack>

                            <Divider sx={{ mb: 2.5 }} />

                            <ThemeSwitcher
                                darkMode={darkMode}
                                setDarkMode={setDarkMode}
                            />
                        </CardContent>
                    </Card>

                    {/* LANGUAGE */}
                    <Card
                        elevation={1}
                        sx={{ borderRadius: 4 }}
                    >
                        <CardContent
                            sx={{ p: { xs: 2, sm: 3 } }}
                        >
                            <Stack
                                direction="row"
                                spacing={1.5}
                                alignItems="center"
                                mb={2}
                            >
                                <Language color="primary" />

                                <Box>
                                    <Typography
                                        variant="h6"
                                        fontWeight={800}
                                    >
                                        {t('Language')}
                                    </Typography>

                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        sx={{ mt: 0.25 }}
                                    >
                                        {t(
                                            'Select your preferred language.'
                                        )}
                                    </Typography>
                                </Box>
                            </Stack>

                            <Divider sx={{ mb: 2.5 }} />

                            <LanguageSwitcher />
                        </CardContent>
                    </Card>

                    {/* ACCOUNT SAFETY */}
                    <Card
                        elevation={1}
                        sx={{ borderRadius: 4 }}
                    >
                        <CardContent
                            sx={{ p: { xs: 2, sm: 3 } }}
                        >
                            <Stack
                                direction="row"
                                spacing={1.5}
                                alignItems="center"
                                mb={2}
                            >
                                <Security color="primary" />

                                <Box>
                                    <Typography
                                        variant="h6"
                                        fontWeight={800}
                                    >
                                        {t('Account Safety')}
                                    </Typography>

                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        sx={{ mt: 0.25 }}
                                    >
                                        {t(
                                            'Manage the safety of your RoamAgro account.'
                                        )}
                                    </Typography>
                                </Box>
                            </Stack>

                            <Divider sx={{ mb: 2.5 }} />

                            <Stack spacing={2}>
                                <Box>
                                    <Typography fontWeight={700}>
                                        {t('Delete Account')}
                                    </Typography>

                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        sx={{
                                            mt: 0.5,
                                            lineHeight: 1.6
                                        }}
                                    >
                                        {t(
                                            'Permanently delete your account and your RoamAgro data.'
                                        )}
                                    </Typography>
                                </Box>

                                <Button
                                    color="error"
                                    variant="outlined"
                                    startIcon={<DeleteForever />}
                                    onClick={() => {
                                        setDeleteError('');
                                        setDeleteOpen(true);
                                    }}
                                    sx={{
                                        borderRadius: 2.5,
                                        alignSelf: {
                                            xs: 'stretch',
                                            sm: 'flex-start'
                                        }
                                    }}
                                >
                                    {t('Delete My Account')}
                                </Button>
                            </Stack>
                        </CardContent>
                    </Card>

                    {/* ABOUT */}
                    <Card
                        elevation={1}
                        sx={{ borderRadius: 4 }}
                    >
                        <CardContent
                            sx={{ p: { xs: 2, sm: 3 } }}
                        >
                            <Stack
                                direction="row"
                                spacing={1.5}
                                alignItems="center"
                                mb={2}
                            >
                                <Info color="primary" />

                                <Box>
                                    <Typography
                                        variant="h6"
                                        fontWeight={800}
                                    >
                                        {t('About')}
                                    </Typography>

                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        sx={{ mt: 0.25 }}
                                    >
                                        {t(
                                            'Information about RoamAgro.'
                                        )}
                                    </Typography>
                                </Box>
                            </Stack>

                            <Divider sx={{ mb: 2.5 }} />

                            <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{
                                    lineHeight: 1.7,
                                    mb: 2.5
                                }}
                            >
                                {t(
                                    'RoamAgro is an agricultural platform helping farmers manage projects, monitor market prices, buy and sell produce, connect with other farmers, and grow profitable agribusinesses.'
                                )}
                            </Typography>

                            <Stack
                                direction="row"
                                spacing={1}
                                flexWrap="wrap"
                                useFlexGap
                            >
                                <Chip
                                    label={t('Version 1.0 MVP')}
                                    color="primary"
                                />

                                <Chip
                                    label={t('Northern Nigeria')}
                                    variant="outlined"
                                />

                                <Chip
                                    label={t('English / Hausa')}
                                    variant="outlined"
                                />
                            </Stack>

                            {/* LEGAL DOCUMENTS */}
                            <Stack
                                direction={{
                                    xs: 'column',
                                    sm: 'row'
                                }}
                                spacing={1.5}
                                flexWrap="wrap"
                                useFlexGap
                                sx={{ mt: 2.5 }}
                            >
                                <Button
                                    variant="outlined"
                                    startIcon={<Security />}
                                    endIcon={<ArrowForward />}
                                    onClick={() =>
                                        navigate('/privacy-policy')
                                    }
                                    sx={{
                                        borderRadius: 2.5,
                                        width: {
                                            xs: '100%',
                                            sm: 'auto'
                                        }
                                    }}
                                >
                                    {t('Privacy Policy')}
                                </Button>

                                <Button
                                    variant="outlined"
                                    startIcon={<Info />}
                                    endIcon={<ArrowForward />}
                                    onClick={() =>
                                        navigate('/terms-and-conditions')
                                    }
                                    sx={{
                                        borderRadius: 2.5,
                                        width: {
                                            xs: '100%',
                                            sm: 'auto'
                                        }
                                    }}
                                >
                                    {t('Terms and Conditions')}
                                </Button>
                            </Stack>
                        </CardContent>
                    </Card>
                </Stack>
            </Box>

            {/* DELETE ACCOUNT CONFIRMATION */}
            <Dialog
                open={deleteOpen}
                onClose={() => {
                    if (!deleting) {
                        setDeleteOpen(false);
                    }
                }}
                fullWidth
                maxWidth="xs"
            >
                <DialogTitle>
                    {t('Delete Account?')}
                </DialogTitle>

                <DialogContent>
                    <Stack spacing={2}>
                        <Alert severity="error">
                            {t(
                                'This action cannot be undone.'
                            )}
                        </Alert>

                        <Typography
                            variant="body2"
                            color="text.secondary"
                        >
                            {t(
                                'Your account, farm projects, community posts and marketplace listings will be permanently deleted.'
                            )}
                        </Typography>

                        {deleteError && (
                            <Alert severity="error">
                                {deleteError}
                            </Alert>
                        )}
                    </Stack>
                </DialogContent>

                <DialogActions
                    sx={{
                        p: 2,
                        gap: 1,
                        flexDirection: {
                            xs: 'column-reverse',
                            sm: 'row'
                        }
                    }}
                >
                    <Button
                        fullWidth
                        disabled={deleting}
                        onClick={() =>
                            setDeleteOpen(false)
                        }
                    >
                        {t('Cancel')}
                    </Button>

                    <Button
                        fullWidth
                        color="error"
                        variant="contained"
                        disabled={deleting}
                        onClick={handleDeleteAccount}
                    >
                        {deleting
                            ? t('Deleting...')
                            : t('Delete Account')}
                    </Button>
                </DialogActions>
            </Dialog>
        </PageLayout>
    );
};

export default Settings;