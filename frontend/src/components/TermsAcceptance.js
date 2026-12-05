import React from "react";
import {
    Box,
    Checkbox,
    FormControlLabel,
    Typography
} from "@mui/material";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

const TermsAcceptance = ({
    checked,
    onChange,
    disabled = false
}) => {
    const { t } = useTranslation();

    return (
        <Box>
            <FormControlLabel
                sx={{
                    alignItems: "flex-start",
                    ml: 0,
                    mr: 0
                }}
                control={
                    <Checkbox
                        checked={checked}
                        onChange={event =>
                            onChange(event.target.checked)
                        }
                        disabled={disabled}
                        sx={{
                            pt: 0.3
                        }}
                    />
                }
                label={
                    <Typography variant="body2">
                        {t("I agree to the Terms and Conditions.")}
                    </Typography>
                }
            />

            <Typography
                variant="body2"
                sx={{
                    pl: 5.25
                }}
            >
                <Typography
                    component={Link}
                    to="/terms-and-conditions"
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="body2"
                    color="text.primary"
                    sx={{
                        textDecoration: "underline"
                    }}
                >
                    {t("Terms and Conditions")}
                </Typography>
            </Typography>
        </Box>
    );
};

export default TermsAcceptance;