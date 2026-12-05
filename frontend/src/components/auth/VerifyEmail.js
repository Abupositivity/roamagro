import React, { useRef, useState } from "react";
import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    CircularProgress,
    Container,
    IconButton,
    InputAdornment,
    Stack,
    TextField,
    Typography
} from "@mui/material";
import {
    Visibility,
    VisibilityOff
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { verifyEmail } from "../../redux/actions/authActions";
import {
    Link,
    useSearchParams
} from "react-router-dom";
import { useTranslation } from "react-i18next";
import TermsAcceptance from "../../components/TermsAcceptance";
import {
    TERMS_VERSION,
    TERMS_ACCEPTANCE_REQUIRED
} from "../../config/terms";

const VerifyEmail = () => {
    const dispatch = useDispatch();
    const [tParams] = useSearchParams();
    const { t } = useTranslation();

    const { loading } = useSelector(state => state.auth);

    const token = tParams.get("token");

    const validToken =
        typeof token === "string" &&
        /^[a-fA-F0-9]{64}$/.test(token);

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [termsAccepted, setTermsAccepted] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [localError, setLocalError] = useState("");
    const [message, setMessage] = useState("");
    const [completed, setCompleted] = useState(false);

    const submittingRef = useRef(false);

    const handleSubmit = async e => {
        e.preventDefault();

        if (loading || completed || submittingRef.current) {
            return;
        }

        setLocalError("");

        if (!validToken) {
            setLocalError(
                t("This verification link is invalid or incomplete.")
            );
            return;
        }

        if (
            Array.from(password).length < 6 ||
            password.length > 128
        ) {
            setLocalError(
                t("Password must be between 6 and 128 characters.")
            );
            return;
        }

        if (new TextEncoder().encode(password).length > 72) {
            setLocalError(
                t("Password must not exceed 72 UTF-8 bytes.")
            );
            return;
        }

        if (password !== confirmPassword) {
            setLocalError(t("Passwords do not match."));
            return;
        }

        if (TERMS_ACCEPTANCE_REQUIRED && !termsAccepted) {
            setLocalError(
                t("You must accept the Terms and Conditions to continue.")
            );
            return;
        }

        submittingRef.current = true;

        try {
            const result = await dispatch(
                verifyEmail(
                    token,
                    password,
                    TERMS_ACCEPTANCE_REQUIRED
                        ? {
                            termsAccepted,
                            termsVersion: TERMS_VERSION
                        }
                        : {}
                )
            );

            if (result?.success) {
                setMessage(
                    result.message ||
                    t("Email verified successfully.")
                );

                setCompleted(true);
                setPassword("");
                setConfirmPassword("");
                setTermsAccepted(false);
                setLocalError("");
            } else {
                setLocalError(
                    result?.message ||
                    t("Email verification failed. The link may have expired.")
                );
            }
        } catch (error) {
            setLocalError(
                t("Something went wrong while verifying your email. Please try again.")
            );
        } finally {
            submittingRef.current = false;
        }
    };

    return (
        <Container maxWidth="sm">
            <Box
                sx={{
                    minHeight: "100vh",
                    display: "flex",
                    alignItems: "center",
                    py: 3
                }}
            >
                <Card
                    sx={{
                        width: "100%",
                        borderRadius: 4
                    }}
                    elevation={3}
                >
                    <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
                        <Stack spacing={2.5}>
                            <Box>
                                <Typography
                                    variant="h4"
                                    fontWeight={800}
                                    align="center"
                                >
                                    {t("Email Verification")}
                                </Typography>

                                {!completed && (
                                    <Typography
                                        color="text.secondary"
                                        align="center"
                                        sx={{ mt: 0.7 }}
                                    >
                                        {t(
                                            "Set your password to verify your email and activate your RoamAgro account."
                                        )}
                                    </Typography>
                                )}
                            </Box>

                            {localError && (
                                <Alert severity="error">
                                    {t(localError)}
                                </Alert>
                            )}

                            {!validToken && !completed && (
                                <Alert severity="warning">
                                    {t(
                                        "This verification link is invalid or incomplete."
                                    )}
                                </Alert>
                            )}

                            {completed ? (
                                <>
                                    <Alert severity="success">
                                        {message}
                                    </Alert>

                                    <Button
                                        component={Link}
                                        to="/login"
                                        variant="contained"
                                        fullWidth
                                        sx={{ borderRadius: 2.5 }}
                                    >
                                        {t("Continue to Login")}
                                    </Button>
                                </>
                            ) : (
                                <>
                                    {validToken && (
                                        <Box
                                            component="form"
                                            onSubmit={handleSubmit}
                                            noValidate
                                        >
                                            <Stack spacing={2}>
                                                <TextField
                                                    fullWidth
                                                    label={t("New Password")}
                                                    type={
                                                        showPassword
                                                            ? "text"
                                                            : "password"
                                                    }
                                                    value={password}
                                                    onChange={e => {
                                                        setPassword(e.target.value);
                                                        setLocalError("");
                                                    }}
                                                    disabled={loading}
                                                    autoComplete="new-password"
                                                    required
                                                    helperText={t(
                                                        "Password must be between 6 and 128 characters."
                                                    )}
                                                    InputProps={{
                                                        endAdornment: (
                                                            <InputAdornment position="end">
                                                                <IconButton
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setShowPassword(
                                                                            previous => !previous
                                                                        )
                                                                    }
                                                                    aria-label={
                                                                        showPassword
                                                                            ? t("Hide password")
                                                                            : t("Show password")
                                                                    }
                                                                >
                                                                    {showPassword
                                                                        ? <VisibilityOff />
                                                                        : <Visibility />}
                                                                </IconButton>
                                                            </InputAdornment>
                                                        )
                                                    }}
                                                />

                                                <TextField
                                                    fullWidth
                                                    label={t("Confirm New Password")}
                                                    type={
                                                        showConfirmPassword
                                                            ? "text"
                                                            : "password"
                                                    }
                                                    value={confirmPassword}
                                                    onChange={e => {
                                                        setConfirmPassword(e.target.value);
                                                        setLocalError("");
                                                    }}
                                                    disabled={loading}
                                                    autoComplete="new-password"
                                                    required
                                                    InputProps={{
                                                        endAdornment: (
                                                            <InputAdornment position="end">
                                                                <IconButton
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setShowConfirmPassword(
                                                                            previous => !previous
                                                                        )
                                                                    }
                                                                    aria-label={
                                                                        showConfirmPassword
                                                                            ? t("Hide password")
                                                                            : t("Show password")
                                                                    }
                                                                >
                                                                    {showConfirmPassword
                                                                        ? <VisibilityOff />
                                                                        : <Visibility />}
                                                                </IconButton>
                                                            </InputAdornment>
                                                        )
                                                    }}
                                                />

                                                {TERMS_ACCEPTANCE_REQUIRED && (
                                                    <TermsAcceptance
                                                        checked={termsAccepted}
                                                        disabled={loading}
                                                        onChange={checked => {
                                                            setTermsAccepted(checked);
                                                            setLocalError("");
                                                        }}
                                                    />
                                                )}

                                                <Button
                                                    fullWidth
                                                    variant="contained"
                                                    size="large"
                                                    type="submit"
                                                    disabled={loading}
                                                    sx={{
                                                        borderRadius: 2.5,
                                                        py: 1.3
                                                    }}
                                                >
                                                    {loading ? (
                                                        <CircularProgress
                                                            size={24}
                                                            color="inherit"
                                                        />
                                                    ) : (
                                                        t("Verify Email Address")
                                                    )}
                                                </Button>
                                            </Stack>
                                        </Box>
                                    )}

                                    <Typography
                                        align="center"
                                        variant="body2"
                                    >
                                        <Typography
                                            component={Link}
                                            to="/login"
                                            color="primary"
                                            fontWeight={700}
                                            sx={{ textDecoration: "none" }}
                                        >
                                            {t("Back to Login")}
                                        </Typography>
                                    </Typography>
                                </>
                            )}
                        </Stack>
                    </CardContent>
                </Card>
            </Box>
        </Container>
    );
};

export default VerifyEmail;