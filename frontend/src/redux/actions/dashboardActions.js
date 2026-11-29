import api from '../../services/api';
import { fetchFarmProjects } from './farmProjectsActions';
import { fetchListings } from './marketplaceActions';
import { fetchPriceIndex } from './priceIndexActions';
import {
    DASHBOARD_REQUEST,
    DASHBOARD_SUCCESS,
    DASHBOARD_FAIL,
    UPDATE_DASHBOARD_POST,
    CLEAR_DASHBOARD_POST,
} from './types';

let activeDashboardRequest = null;

const getError = (error) =>
    error?.response?.data?.message ||
    error?.message ||
    'Unable to load dashboard.';

const getEndpoint = (type = '') =>
    type ? `/dashboard${type}` : '/dashboard';

const isOffline = () =>
    typeof navigator !== 'undefined' &&
    navigator.onLine === false;

const getSessionToken = () =>
    localStorage.getItem('token');

const isCurrentSession = (request) =>
    activeDashboardRequest === request &&
    request.token === getSessionToken();

const beginDashboardRequest = () => {
    const token = getSessionToken();

    if (
        activeDashboardRequest &&
        activeDashboardRequest.token === token
    ) {
        return null;
    }

    const request = { token };

    activeDashboardRequest = request;

    return request;
};

const finishDashboardRequest = (request) => {
    if (activeDashboardRequest === request) {
        activeDashboardRequest = null;
    }
};

export const fetchDashboard =
    (type = '', options = {}) =>
    async (dispatch, getState) => {
        const { silent = false } = options;

        if (isOffline()) {
            return {
                success: false,
                skipped: true,
                offline: true,
            };
        }

        const dashboardState = getState().dashboard;

        if (
            dashboardState?.loading ||
            dashboardState?.refreshing
        ) {
            return {
                success: false,
                skipped: true,
            };
        }

        const request = beginDashboardRequest();

        if (!request) {
            return {
                success: false,
                skipped: true,
            };
        }

        try {
            dispatch({
                type: DASHBOARD_REQUEST,
                meta: { silent },
            });

            const res = await api.get(
                getEndpoint(type)
            );

            if (!isCurrentSession(request)) {
                return {
                    success: false,
                    skipped: true,
                };
            }

            dispatch({
                type: DASHBOARD_SUCCESS,
                payload: res.data.data,
                meta: { silent },
            });

            return {
                success: true,
                data: res.data.data,
            };
        } catch (error) {
            if (!isCurrentSession(request)) {
                return {
                    success: false,
                    skipped: true,
                };
            }

            const message = getError(error);

            dispatch({
                type: DASHBOARD_FAIL,
                payload: message,
                meta: { silent },
            });

            return {
                success: false,
                message,
            };
        } finally {
            finishDashboardRequest(request);
        }
    };

export const refreshDashboard =
    (options = {}) =>
    async (dispatch, getState) => {
        const {
            type = '',
            silent = true,
            force = false,
        } = options;

        if (isOffline()) {
            return {
                success: false,
                skipped: true,
                offline: true,
            };
        }

        const state = getState();

        if (
            state.dashboard?.loading ||
            state.dashboard?.refreshing
        ) {
            return {
                success: false,
                skipped: true,
            };
        }

        const request = beginDashboardRequest();

        if (!request) {
            return {
                success: false,
                skipped: true,
            };
        }

        const loadSupportingData =
            force ||
            !state.dashboard?.lastUpdated;

        const supportingRequests = [];

        const addSupportingRequest = (action) => {
            const supportingRequest =
                Promise.resolve().then(() => {
                    if (
                        !isCurrentSession(request) ||
                        isOffline()
                    ) {
                        return {
                            success: false,
                            skipped: true,
                        };
                    }

                    return dispatch(action());
                });

            supportingRequests.push(
                supportingRequest
            );
        };

        try {
            dispatch({
                type: DASHBOARD_REQUEST,
                meta: { silent },
            });

            if (loadSupportingData) {
                if (
                    (
                        force ||
                        !state.farmProjects?.projects?.length
                    ) &&
                    !state.farmProjects?.loading
                ) {
                    addSupportingRequest(
                        () => fetchFarmProjects()
                    );
                }

                if (
                    (
                        force ||
                        !state.marketplace?.listings?.length
                    ) &&
                    !state.marketplace?.loading &&
                    !state.marketplace?.loadingMore
                ) {
                    addSupportingRequest(
                        () =>
                            fetchListings({
                                page: 1,
                                limit: 12,
                            })
                    );
                }

                if (
                    (
                        force ||
                        !state.priceIndex?.priceIndex?.length
                    ) &&
                    !state.priceIndex?.loading &&
                    !state.priceIndex?.loadingMore
                ) {
                    addSupportingRequest(
                        () =>
                            fetchPriceIndex({
                                page: 1,
                                limit: 12,
                            })
                    );
                }
            }

            const [
                dashboardResult,
            ] = await Promise.allSettled([
                api.get(getEndpoint(type)),
                ...supportingRequests,
            ]);

            if (!isCurrentSession(request)) {
                return {
                    success: false,
                    skipped: true,
                };
            }

            if (
                dashboardResult.status === 'rejected'
            ) {
                throw dashboardResult.reason;
            }

            const res = dashboardResult.value;

            dispatch({
                type: DASHBOARD_SUCCESS,
                payload: res.data.data,
                meta: { silent },
            });

            return {
                success: true,
                data: res.data.data,
            };
        } catch (error) {
            if (!isCurrentSession(request)) {
                return {
                    success: false,
                    skipped: true,
                };
            }

            const message = getError(error);

            dispatch({
                type: DASHBOARD_FAIL,
                payload: message,
                meta: { silent },
            });

            return {
                success: false,
                message,
            };
        } finally {
            finishDashboardRequest(request);
        }
    };

export const updateDashboardPost =
    (text) => ({
        type: UPDATE_DASHBOARD_POST,
        payload: text,
    });

export const clearDashboardPost =
    () => ({
        type: CLEAR_DASHBOARD_POST,
    });