import React from 'react';

import {
    Alert,
    Box,
    Button,
    Container,
    Divider,
    Link as MuiLink,
    Paper,
    Stack,
    Typography,
} from '@mui/material';

import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const sections = [
    {
        title: '1. Introduction',
        paragraphs: [
            'RoamAgro is an agricultural platform helping farmers manage projects, monitor market prices, buy and sell produce, connect with other farmers, and grow profitable agribusinesses.',
            'These Terms and Conditions govern your access to and use of RoamAgro through its website, Progressive Web App (PWA) and any officially released mobile applications.',
            'By accepting these Terms and Conditions and using RoamAgro, you agree to comply with them.',
        ],
    },
    {
        title: '2. About RoamAgro',
        paragraphs: [
            'RoamAgro operates from Zaria, Kaduna, Nigeria.',
            'RoamAgro provides digital agricultural tools designed for farmers, consumers, agro dealers and agro processors.',
        ],
    },
    {
        title: '3. Eligibility',
        paragraphs: [
            'You must be at least 18 years old, provide accurate registration information and have the legal capacity to enter into an agreement.',
            'You must comply with applicable laws and these Terms and Conditions.',
            'If you use RoamAgro on behalf of a business or organization, you must have the authority to represent that organization.',
        ],
    },
    {
        title: '4. User Accounts',
        paragraphs: [
            'You may register using your email address or a supported Google account.',
            'You are responsible for maintaining accurate account information, protecting your credentials, keeping your password confidential and reporting suspected unauthorized access.',
            'Email-based accounts must complete email verification before accessing authenticated services.',
            'You must not impersonate another person, create fraudulent accounts or access another user’s account without authorization.',
        ],
    },
    {
        title: '5. RoamAgro Services',
        paragraphs: [
            'RoamAgro provides the following core services:',
        ],
        features: [
            {
                title: 'Agri-Feed',
                description:
                    'Get agricultural tips, best practices and useful farming knowledge.',
            },
            {
                title: 'Farm Management',
                description:
                    'Plan, monitor and manage your farm projects, activities, expenses and income.',
            },
            {
                title: 'Marketplace',
                description:
                    'Buy and sell agricultural produce, livestock, equipment and farm inputs.',
            },
            {
                title: 'Live Price Index',
                description:
                    'Monitor agricultural commodity prices across Nigerian markets.',
            },
            {
                title: 'Community',
                description:
                    'Connect with farmers, share knowledge and learn from the agricultural community.',
            },
        ],
        additionalParagraphs: [
            'Additional functionality includes weather information, notifications, price alerts, financial reports, subscriptions and advertising.',
        ],
    },
    {
        title: '6. Farm Management and Financial Information',
        paragraphs: [
            'RoamAgro provides tools to help users organize agricultural projects and maintain farm records.',
            'You are responsible for the accuracy of the information you enter, including project details, activities, expenses, harvests and income.',
            'Financial summaries and reports are generated from available records and are intended to support farm management decisions.',
            'They do not constitute professional accounting, investment or financial advice.',
            'RoamAgro does not guarantee agricultural productivity, profitability or business success.',
        ],
    },
    {
        title: '7. Agricultural Information and Market Prices',
        paragraphs: [
            'Agricultural tips, weather forecasts, market prices and other information are provided for informational purposes.',
            'Information may originate from users, extension officers, external service providers or other available sources.',
            'Market prices and weather conditions may change and may not always reflect current conditions in every location.',
            'Users should independently verify important information and seek qualified professional advice where necessary before making agricultural, financial or commercial decisions.',
        ],
    },
    {
        title: '8. Marketplace Transactions',
        paragraphs: [
            'RoamAgro provides a platform through which buyers and sellers can discover agricultural products and contact one another.',
            'For transactions arranged directly between users, RoamAgro is not the buyer, seller, delivery provider or payment intermediary.',
        ],
        features: [
            {
                title: 'Seller Responsibilities',
                description:
                    'Sellers must provide accurate product descriptions, prices and availability, have the legal right to sell listed products, disclose relevant defects and comply with applicable product safety, licensing and agricultural regulations. Misleading or fraudulent listings are prohibited.',
            },
            {
                title: 'Buyer Responsibilities',
                description:
                    'Buyers should verify seller information and product availability, inspect products where reasonably possible, confirm prices, payment arrangements and delivery conditions, and exercise caution when dealing with unfamiliar sellers.',
            },
        ],
        additionalParagraphs: [
            'Buyers and sellers are responsible for fulfilling their respective transaction obligations.',
            'Users may report suspicious listings or accounts to RoamAgro.',
            'Nothing in this section removes RoamAgro’s own obligations under applicable law.',
        ],
    },
    {
        title: '9. Free and Premium Plans',
        paragraphs: [
            'RoamAgro offers Free and Premium subscription plans.',
        ],
        features: [
            {
                title: 'Free Plan',
                description:
                    'The Free Plan provides essential agricultural tools, up to three Farm Projects, up to three Marketplace listings and advertisements within supported areas of the platform.',
            },
            {
                title: 'RoamAgro Premium',
                description:
                    'Premium provides unlimited Farm Projects, unlimited Marketplace listings, advanced financial tools, financial report exports and an advertisement-free experience.',
            },
        ],
        additionalParagraphs: [
            'Completed projects and sold listings count towards their respective limits until deleted.',
            'Premium features are available during an active subscription period.',
        ],
    },
    {
        title: '10. Subscription Pricing and Payments',
        paragraphs: [
            'Current RoamAgro Premium pricing is ₦500 per month or ₦5,000 per year.',
            'Website subscription payments are processed through Paystack.',
            'The applicable price and subscription duration will be displayed before payment.',
            'Each Premium subscription is purchased through a one-time payment for the selected monthly or annual subscription period.',
            'Subscriptions expire automatically at the end of the purchased period and do not renew automatically. No cancellation is required.',
            'Users may manually renew their subscriptions to extend Premium access.',
            'When a Premium subscription expires, the account returns to the Free Plan and its applicable feature restrictions and usage limits.',
            'Existing records are not deleted solely because a Premium subscription expires.',
            'Any future pricing changes will be communicated before they apply to new purchases or renewals.',
        ],
    },
    {
        title: '11. Subscription Expiration and Refunds',
        paragraphs: [
            'Subscription payments are non-refundable except where a refund is required by applicable law.',
            'Users who choose to discontinue Premium may simply allow their subscription to expire.',
            'Payment errors, duplicate charges and failed subscription activations should be reported to roamagro@gmail.com with the relevant transaction reference.',
            'Nothing in these Terms and Conditions restricts your statutory cancellation, refund or consumer protection rights.',
        ],
    },
    {
        title: '12. Community Conduct and User Content',
        paragraphs: [
            'Users may publish agricultural tips, community posts, comments, photographs and other supported content.',
            'You must ensure that content you submit is lawful, appropriate and does not infringe the rights of others.',
            'The following activities are prohibited:',
        ],
        items: [
            'Fraud, scams and impersonation.',
            'Harassment, threats and abusive behaviour.',
            'Discrimination and hateful content.',
            'Sexual or exploitative content.',
            'Spam and misleading promotions.',
            'False or deliberately harmful agricultural information.',
            'Illegal product listings.',
            'Unauthorized disclosure of personal information.',
            'Copyright and intellectual property infringement.',
            'Distribution of malicious software.',
        ],
        additionalParagraphs: [
            'RoamAgro may review reports and take appropriate moderation action against content or accounts that violate these requirements.',
        ],
    },
    {
        title: '13. Ownership of User Content',
        paragraphs: [
            'You retain ownership of original content that you submit to RoamAgro.',
            'By submitting content, you grant RoamAgro a non-exclusive, royalty-free licence to store, process, display and distribute that content as reasonably necessary to operate the platform and provide its services.',
            'This permission is limited to the purposes of providing and maintaining RoamAgro services.',
            'It ends when the relevant content is deleted, except where continued retention is legally required or temporarily necessary for backups, security or dispute resolution.',
        ],
    },
    {
        title: '14. Advertising',
        paragraphs: [
            'RoamAgro uses its internal advertising system and Google AdSense to display advertisements.',
            'Advertisements may include agricultural products, services, businesses and other permitted promotional content.',
            'Advertisers must provide accurate information and comply with applicable advertising laws and RoamAgro advertising requirements.',
            'Users should independently assess advertised products and services before making purchases.',
            'The display of an advertisement does not necessarily constitute an endorsement by RoamAgro.',
            'Users must not generate fraudulent advertisement impressions or clicks.',
            'Information about advertising-related data processing is provided in the RoamAgro Privacy Policy.',
        ],
    },
    {
        title: '15. Intellectual Property',
        paragraphs: [
            'The RoamAgro name, logo, branding, original platform content, software and design elements are protected by applicable intellectual property laws.',
            'Users must not use RoamAgro branding without authorization, copy or redistribute protected platform content without permission, misrepresent their relationship with RoamAgro or reproduce proprietary software without authorization.',
            'These restrictions do not override rights granted under applicable open-source licences or laws.',
        ],
    },
    {
        title: '16. Acceptable Use and Platform Security',
        paragraphs: [
            'Users must not engage in the following activities:',
        ],
        items: [
            'Attempt unauthorized access to RoamAgro systems.',
            'Circumvent authentication or security controls.',
            'Manipulate subscriptions, payments or usage limits.',
            'Interfere with platform operations.',
            'Collect other users’ information without authorization.',
            'Introduce malicious software.',
            'Abuse application programming interfaces or automated requests.',
        ],
        additionalParagraphs: [
            'RoamAgro may apply reasonable security measures, access restrictions and rate limits to protect its services and users.',
        ],
    },
    {
        title: '17. Account Suspension and Termination',
        paragraphs: [
            'RoamAgro may restrict, suspend or terminate accounts where reasonably necessary because of violations of these Terms and Conditions, fraudulent or unlawful activities, security threats, abuse of platform services or applicable legal requirements.',
            'Where appropriate and lawful, affected users will be informed of the reason for the action and may contact RoamAgro to request a review.',
            'You can request account deletion through Settings, under Account Safety, by selecting Delete My Account.',
            'Personal information associated with deleted accounts will be handled in accordance with the Privacy Policy and applicable legal retention requirements.',
        ],
    },
    {
        title: '18. Service Availability',
        paragraphs: [
            'RoamAgro aims to provide reliable and accessible services.',
            'However, temporary interruptions may occur because of maintenance, technical problems, internet connectivity, external service failures or circumstances beyond reasonable control.',
            'RoamAgro may update or improve its services as necessary.',
            'Where significant changes affect paid services, RoamAgro will provide appropriate notice and remedies where required by law.',
        ],
    },
    {
        title: '19. Third-Party Services',
        paragraphs: [
            'RoamAgro integrates with external service providers, including Google, Paystack, Cloudinary and weather information providers.',
            'Certain third-party services may have their own terms and privacy policies.',
            'Users should review the applicable third-party requirements when using those services.',
            'RoamAgro remains responsible for its own legal and contractual obligations when using external providers.',
        ],
    },
    {
        title: '20. Privacy and Data Protection',
        paragraphs: [
            'RoamAgro processes personal information in accordance with its Privacy Policy and applicable data protection laws.',
            'The Privacy Policy explains how personal information is collected, used, stored, protected and shared.',
        ],
        links: [
            {
                label: 'Privacy Policy',
                href: '/privacy-policy',
                internal: true,
            },
        ],
    },
    {
        title: '21. Responsibility and Liability',
        paragraphs: [
            'Users are responsible for their own agricultural, financial and commercial decisions and for fulfilling agreements they enter into with other users.',
            'RoamAgro does not guarantee particular farming outcomes, market prices, weather conditions or commercial results.',
            'Responsibility for losses or damages will be determined according to applicable law and the circumstances of the relevant activity.',
            'Nothing in these Terms and Conditions excludes liability that cannot lawfully be excluded or restricts any mandatory consumer rights.',
        ],
    },
    {
        title: '22. Governing Law and Dispute Resolution',
        paragraphs: [
            'These Terms and Conditions are governed by the applicable laws of the Federal Republic of Nigeria.',
            'Users experiencing disputes or complaints are encouraged to contact RoamAgro to seek a reasonable resolution.',
            'Users retain the right to seek assistance from relevant regulatory authorities, including the Federal Competition and Consumer Protection Commission (FCCPC), or a court of competent jurisdiction.',
        ],
        links: [
            {
                label: 'Federal Competition and Consumer Protection Commission',
                href: 'https://fccpc.gov.ng/',
            },
        ],
    },
    {
        title: '23. Changes to These Terms and Conditions',
        paragraphs: [
            'RoamAgro may update these Terms and Conditions to reflect changes in its services, business operations or legal requirements.',
            'Updated versions will be published on the platform with the applicable effective date.',
            'Users will receive appropriate notice of material changes and may be required to accept revised terms before continuing to use affected services.',
            'Changes will not remove rights already acquired under applicable law.',
        ],
    },
    {
        title: '24. Contact Information',
        paragraphs: [
            'For questions, complaints or concerns regarding these Terms and Conditions, please contact RoamAgro.',
        ],
    },
];

const TermsAndConditions = () => {
    const { t } = useTranslation();

    const renderParagraph = (paragraph) => (
        <Typography
            key={paragraph}
            variant="body1"
            color="text.secondary"
            sx={{ lineHeight: 1.8 }}
        >
            {t(paragraph)}
        </Typography>
    );

    return (
        <Container
            component="main"
            maxWidth="md"
            sx={{
                py: { xs: 3, sm: 5 },
                px: { xs: 2, sm: 3 },
            }}
        >
            <Stack spacing={3}>
                <Box>
                    <Button
                        component={Link}
                        to="/"
                        variant="outlined"
                        size="small"
                        sx={{ mb: 3 }}
                    >
                        {t('Home')}
                    </Button>

                    <Typography
                        variant="h4"
                        component="h1"
                        fontWeight={800}
                        sx={{
                            fontSize: {
                                xs: '1.8rem',
                                sm: '2.4rem',
                            },
                        }}
                    >
                        {t('Terms and Conditions')}
                    </Typography>

                    <Typography
                        variant="h6"
                        fontWeight={700}
                        sx={{ mt: 1 }}
                    >
                        RoamAgro
                    </Typography>

                    <Typography color="text.secondary">
                        {t('Your Agribusiness Companion')}
                    </Typography>

                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mt: 2 }}
                    >
                        {t('Terms Version')}: 1.0
                    </Typography>

                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mt: 0.5 }}
                    >
                        {t('Effective Date')}: {t('January 1, 2027')}
                    </Typography>
                </Box>

                <Alert severity="info">
                    {t(
                        'Draft Terms and Conditions — pending final legal and operational verification.'
                    )}
                </Alert>

                <Paper
                    elevation={1}
                    sx={{
                        p: { xs: 2.5, sm: 4 },
                        borderRadius: 4,
                        overflowWrap: 'anywhere',
                    }}
                >
                    <Stack
                        spacing={3}
                        divider={<Divider />}
                    >
                        {sections.map((section) => (
                            <Box
                                component="section"
                                key={section.title}
                            >
                                <Typography
                                    component="h2"
                                    variant="h6"
                                    fontWeight={800}
                                    sx={{ mb: 1.5 }}
                                >
                                    {t(section.title)}
                                </Typography>

                                <Stack spacing={1.5}>
                                    {section.paragraphs.map(
                                        renderParagraph
                                    )}

                                    {section.features?.map(
                                        (feature) => (
                                            <Box key={feature.title}>
                                                <Typography
                                                    component="h3"
                                                    fontWeight={700}
                                                    sx={{ mb: 0.5 }}
                                                >
                                                    {t(feature.title)}
                                                </Typography>

                                                <Typography
                                                    color="text.secondary"
                                                    sx={{
                                                        lineHeight: 1.8,
                                                    }}
                                                >
                                                    {t(
                                                        feature.description
                                                    )}
                                                </Typography>
                                            </Box>
                                        )
                                    )}

                                    {section.items && (
                                        <Box
                                            component="ul"
                                            sx={{
                                                m: 0,
                                                pl: 3,
                                            }}
                                        >
                                            {section.items.map(
                                                (item) => (
                                                    <Typography
                                                        key={item}
                                                        component="li"
                                                        color="text.secondary"
                                                        sx={{
                                                            lineHeight: 1.8,
                                                            mb: 0.5,
                                                        }}
                                                    >
                                                        {t(item)}
                                                    </Typography>
                                                )
                                            )}
                                        </Box>
                                    )}

                                    {section.additionalParagraphs?.map(
                                        renderParagraph
                                    )}

                                    {section.links?.map(
                                        (link) => (
                                            <MuiLink
                                                key={link.href}
                                                {...(
                                                    link.internal
                                                        ? {
                                                            component: Link,
                                                            to: link.href,
                                                        }
                                                        : {
                                                            href: link.href,
                                                            target: '_blank',
                                                            rel: 'noopener noreferrer',
                                                        }
                                                )}
                                                color="text.primary"
                                                underline="always"
                                            >
                                                {t(link.label)}
                                            </MuiLink>
                                        )
                                    )}
                                </Stack>
                            </Box>
                        ))}

                        <Stack spacing={0.5}>
                            <Typography fontWeight={700}>
                                RoamAgro
                            </Typography>

                            <Typography color="text.secondary">
                                Zaria, Kaduna, Nigeria.
                            </Typography>

                            <MuiLink
                                href="mailto:roamagro@gmail.com"
                                color="text.primary"
                                underline="always"
                            >
                                roamagro@gmail.com
                            </MuiLink>

                            <MuiLink
                                component={Link}
                                to="/"
                                color="text.primary"
                                underline="always"
                            >
                                https://roamagro.com
                            </MuiLink>
                        </Stack>
                    </Stack>
                </Paper>

                <Typography
                    variant="body2"
                    align="center"
                    color="text.secondary"
                >
                    RoamAgro — {t('Your Agribusiness Companion')}
                </Typography>
            </Stack>
        </Container>
    );
};

export default TermsAndConditions;