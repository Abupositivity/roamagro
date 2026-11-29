import React, {
    memo,
    useCallback,
    useEffect,
    useRef,
    useState
} from "react";
import {
    Avatar,
    Box,
    CircularProgress,
    Paper,
    Stack,
    Typography,
    Chip
} from "@mui/material";
import WbSunnyOutlinedIcon from "@mui/icons-material/WbSunnyOutlined";
import CloudOutlinedIcon from "@mui/icons-material/CloudOutlined";
import NightsStayOutlinedIcon from "@mui/icons-material/NightsStayOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import weatherService from "../../services/weatherService";

const WEATHER_REFRESH_INTERVAL = 15 * 60 * 1000;
const WEATHER_STALE_TIME = WEATHER_REFRESH_INTERVAL;

const DashboardHeader = () => {
    const { t, i18n } = useTranslation();

    const user = useSelector(
        state => state.auth.user
    );

    const [weather, setWeather] = useState(null);
    const [weatherLoading, setWeatherLoading] = useState(true);

    const weatherRef = useRef(null);
    const lastWeatherUpdateRef = useRef(0);
    const weatherRequestRef = useRef(null);
    const requestVersionRef = useRef(0);

    const language =
        i18n.resolvedLanguage || i18n.language;

    const userKey =
        user?._id ||
        user?.id ||
        user?.email ||
        (user ? "authenticated" : null);

    const hour = new Date().getHours();

    const greeting =
        hour < 12
            ? t("Good Morning")
            : hour < 17
                ? t("Good Afternoon")
                : t("Good Evening");

    const greetingIcon =
        hour < 12
            ? <WbSunnyOutlinedIcon color="warning" />
            : hour < 17
                ? <CloudOutlinedIcon color="primary" />
                : <NightsStayOutlinedIcon color="secondary" />;

    const initials =
        user?.name
            ?.split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map(part => part.charAt(0).toUpperCase())
            .join("")
        || "R";

    const loadWeather = useCallback(
        async (force = false) => {
            if (!userKey) {
                setWeatherLoading(false);
                return;
            }

            if (navigator.onLine === false) {
                setWeatherLoading(false);
                return;
            }

            if (weatherRequestRef.current) {
                return;
            }

            if (
                !force &&
                lastWeatherUpdateRef.current &&
                Date.now() - lastWeatherUpdateRef.current <
                    WEATHER_STALE_TIME
            ) {
                return;
            }

            const requestVersion =
                requestVersionRef.current;

            if (!weatherRef.current) {
                setWeatherLoading(true);
            }

            const request = Promise.resolve()
                .then(() =>
                    weatherService.getWeather(
                        user?.location,
                        {
                            lga: user?.lga,
                            state: user?.state,
                            location: user?.location
                        }
                    )
                );

            weatherRequestRef.current = request;

            try {
                const data = await request;

                if (
                    requestVersion !==
                    requestVersionRef.current
                ) {
                    return;
                }

                weatherRef.current = data;
                lastWeatherUpdateRef.current = Date.now();

                setWeather(data);
            } catch (error) {
                if (
                    requestVersion !==
                    requestVersionRef.current
                ) {
                    return;
                }

                // Preserve previously loaded weather.
                console.warn(
                    "Weather unavailable:",
                    error?.message
                );
            } finally {
                if (
                    weatherRequestRef.current === request
                ) {
                    weatherRequestRef.current = null;
                }

                if (
                    requestVersion ===
                    requestVersionRef.current
                ) {
                    setWeatherLoading(false);
                }
            }
        },
        [
            userKey,
            user?.lga,
            user?.state,
            user?.location
        ]
    );

    useEffect(() => {
        requestVersionRef.current += 1;

        weatherRequestRef.current = null;
        weatherRef.current = null;
        lastWeatherUpdateRef.current = 0;

        setWeather(null);
        setWeatherLoading(Boolean(userKey));

        if (userKey) {
            loadWeather(true);
        }

        return () => {
            requestVersionRef.current += 1;
            weatherRequestRef.current = null;
        };
    }, [userKey, loadWeather]);

    useEffect(() => {
        const interval = window.setInterval(() => {
            if (
                document.visibilityState === "visible" &&
                navigator.onLine !== false
            ) {
                loadWeather();
            }
        }, WEATHER_REFRESH_INTERVAL);

        return () => {
            window.clearInterval(interval);
        };
    }, [loadWeather]);

    useEffect(() => {
        const handleVisibilityChange = () => {
            if (
                document.visibilityState !== "visible" ||
                navigator.onLine === false
            ) {
                return;
            }

            loadWeather();
        };

        const handleOnline = () => {
            if (
                document.visibilityState === "visible"
            ) {
                loadWeather(true);
            }
        };

        document.addEventListener(
            "visibilitychange",
            handleVisibilityChange
        );

        window.addEventListener(
            "online",
            handleOnline
        );

        return () => {
            document.removeEventListener(
                "visibilitychange",
                handleVisibilityChange
            );

            window.removeEventListener(
                "online",
                handleOnline
            );
        };
    }, [loadWeather]);

    useEffect(() => {
        if (weatherRef.current) {
            loadWeather(true);
        }
    }, [language, loadWeather]);

    return (
        <Paper
            elevation={2}
            sx={{
                p: { xs: 2, sm: 3 },
                borderRadius: 3
            }}
        >
            <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
            >
                <Box>
                    <Stack
                        direction="row"
                        spacing={1}
                        alignItems="center"
                    >
                        {greetingIcon}

                        <Typography
                            variant="h5"
                            fontWeight={700}
                        >
                            {greeting}
                        </Typography>
                    </Stack>

                    <Typography
                        variant="body1"
                        color="text.secondary"
                        mt={1}
                    >
                        <strong>
                            {user?.name || t("Farmer")}
                        </strong>
                    </Typography>
                </Box>

                <Avatar
                    src={user?.profilePhoto || undefined}
                    alt={
                        user?.name ||
                        t("RoamAgro user")
                    }
                    sx={{
                        width: 60,
                        height: 60,
                        bgcolor: "primary.main",
                        fontSize: 24,
                        fontWeight: 700
                    }}
                >
                    {!user?.profilePhoto && initials}
                </Avatar>
            </Stack>

            <Box mt={3}>
                {weatherLoading && !weather ? (
                    <Stack
                        direction="row"
                        spacing={1}
                        alignItems="center"
                    >
                        <CircularProgress size={20} />

                        <Typography
                            variant="body2"
                            color="text.secondary"
                        >
                            {t("Loading weather...")}
                        </Typography>
                    </Stack>
                ) : weather ? (
                    <Box>
                        <Stack
                            direction={{
                                xs: "column",
                                sm: "row"
                            }}
                            spacing={2}
                            alignItems={{
                                xs: "flex-start",
                                sm: "center"
                            }}
                        >
                            <Chip
                                icon={<LocationOnOutlinedIcon />}
                                label={
                                    weather.country
                                        ? `${weather.location}, ${weather.country}`
                                        : weather.location
                                }
                                color="success"
                                variant="outlined"
                            />

                            <Typography
                                variant="h6"
                                fontWeight={700}
                            >
                                {typeof weather.temperature === "number"
                                    ? `${Math.round(
                                        weather.temperature
                                    )}°C`
                                    : "--"}
                            </Typography>

                            <Typography color="text.secondary">
                                {t(weather.condition)}
                            </Typography>
                        </Stack>

                        {weather.forecast?.length > 0 && (
                            <Stack
                                direction={{
                                    xs: "column",
                                    sm: "row"
                                }}
                                spacing={1}
                                mt={2}
                            >
                                {weather.forecast.map(day => (
                                    <Chip
                                        key={day.date}
                                        label={`${new Date(
                                            day.date
                                        ).toLocaleDateString(
                                            undefined,
                                            {
                                                weekday: "short"
                                            }
                                        )}: ${
                                            typeof day.maxTemperature === "number"
                                                ? Math.round(
                                                    day.maxTemperature
                                                )
                                                : "--"
                                        }°/${
                                            typeof day.minTemperature === "number"
                                                ? Math.round(
                                                    day.minTemperature
                                                )
                                                : "--"
                                        }°C`}
                                        variant="outlined"
                                        size="small"
                                    />
                                ))}
                            </Stack>
                        )}
                    </Box>
                ) : (
                    <Chip
                        label={t("Weather unavailable")}
                        color="default"
                        variant="outlined"
                    />
                )}
            </Box>
        </Paper>
    );
};

export default memo(DashboardHeader);