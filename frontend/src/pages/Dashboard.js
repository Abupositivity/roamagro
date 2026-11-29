import React, {
    useCallback,
    useEffect,
    useRef,
} from "react";

import {
    Box,
    Stack,
    Typography,
    Alert,
    Button,
} from "@mui/material";

import RefreshIcon from "@mui/icons-material/Refresh";

import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";

import PageLayout from "../components/layout/PageLayout";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import QuickActions from "../components/dashboard/QuickActions";
import RecentProjects from "../components/dashboard/RecentProjects";
import MarketplacePreview from "../components/dashboard/MarketplacePreview";
import PriceTicker from "../components/dashboard/PriceTicker";
import AgriFeed from "../components/community/AgriFeed";

import AdPlacement from "../components/advertising/AdPlacement";

import {
    refreshDashboard,
} from "../redux/actions/dashboardActions";

const REFRESH_INTERVAL = 60 * 1000;
const STALE_TIME = 30 * 1000;

const Dashboard = () => {
    const { t } = useTranslation();
    const dispatch = useDispatch();

    const {
        loading,
        refreshing,
        error,
        lastUpdated,
    } = useSelector(
        (state) => state.dashboard
    );

    const refreshInProgress = useRef(false);

    const refresh = useCallback(
        async (silent = true, force = false) => {
            if (
                refreshInProgress.current ||
                navigator.onLine === false ||
                document.visibilityState !== "visible"
            ) {
                return;
            }

            refreshInProgress.current = true;

            try {
                return await dispatch(
                    refreshDashboard({
                        silent,
                        force,
                    })
                );
            } finally {
                refreshInProgress.current = false;
            }
        },
        [dispatch]
    );

    useEffect(() => {
        refresh(true);
    }, [refresh]);

    useEffect(() => {
        const interval = window.setInterval(() => {
            if (
                !lastUpdated ||
                Date.now() - lastUpdated >= STALE_TIME
            ) {
                refresh(true);
            }
        }, REFRESH_INTERVAL);

        return () => {
            window.clearInterval(interval);
        };
    }, [lastUpdated, refresh]);

    useEffect(() => {
        const handleVisibilityChange = () => {
            if (
                document.visibilityState !== "visible"
            ) {
                return;
            }

            const updatedAt = lastUpdated || 0;

            if (
                !updatedAt ||
                Date.now() - updatedAt >= STALE_TIME
            ) {
                refresh(true);
            }
        };

        document.addEventListener(
            "visibilitychange",
            handleVisibilityChange
        );

        return () => {
            document.removeEventListener(
                "visibilitychange",
                handleVisibilityChange
            );
        };
    }, [lastUpdated, refresh]);

    useEffect(() => {
        const handleOnline = () => {
            if (
                document.visibilityState === "visible"
            ) {
                refresh(true);
            }
        };

        window.addEventListener(
            "online",
            handleOnline
        );

        return () => {
            window.removeEventListener(
                "online",
                handleOnline
            );
        };
    }, [refresh]);

    useEffect(() => {
        const handleRefresh = (event) => {
            if (
                event.detail?.route !== "/dashboard"
            ) {
                return;
            }

            refresh(true);
        };

        window.addEventListener(
            "roamagro:refresh-page",
            handleRefresh
        );

        return () => {
            window.removeEventListener(
                "roamagro:refresh-page",
                handleRefresh
            );
        };
    }, [refresh]);

    const handleRetry = () => {
        refresh(true, true);
    };

    return (
        <PageLayout>
            <Stack spacing={3}>
                {error && (
                    <Alert
                        severity="warning"
                        action={
                            <Button
                                color="inherit"
                                size="small"
                                startIcon={<RefreshIcon />}
                                disabled={loading || refreshing}
                                onClick={handleRetry}
                            >
                                {t("Retry")}
                            </Button>
                        }
                    >
                        {t(
                            "Some dashboard information could not be updated."
                        )}
                    </Alert>
                )}

                <DashboardHeader />

                <QuickActions />

                <RecentProjects />

                <MarketplacePreview />

                <AdPlacement placement="dashboard" />

                <PriceTicker />

                <Box>
                    <Typography
                        variant="h6"
                        fontWeight={700}
                        gutterBottom
                    >
                        {t("Agri-Feed")} 🌱
                    </Typography>

                    <Typography
                        variant="body2"
                        color="text.secondary"
                        mb={3}
                    >
                        {t(
                            "Daily agricultural tips and best practices shared by agricultural experts."
                        )}
                    </Typography>

                    <AgriFeed />
                </Box>
            </Stack>
        </PageLayout>
    );
};

export default Dashboard;