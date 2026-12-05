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
            'This Privacy Policy explains how we collect, use, store, share and protect your personal information when you use RoamAgro through our website, Progressive Web App (PWA) or Android application when available.',
        ],
    },
    {
        title: '2. Who We Are',
        paragraphs: [
            'RoamAgro operates from Zaria, Kaduna, Nigeria.',
            'For privacy-related questions or requests, contact us at roamagro@gmail.com.',
        ],
    },
    {
        title: '3. Information We Collect',
        paragraphs: [
            'Account information: Your name, email address, authentication information, profile photo, phone number, bio, account role and location information that you provide.',
            'Farm Management information: Farm projects, activities, tasks, reminders, expenses, income, harvests and related records.',
            'Marketplace information: Product descriptions, prices, photographs, availability, contact information and listing locations.',
            'Community and Agri-Feed information: Posts, comments, reactions, shares, connections and reports.',
            'Market price information: Commodity prices, market locations, price submissions and price alerts.',
            'Device location: With your permission, we may access your device location to provide weather information and nearby Marketplace results.',
            'Payment information: Transaction references, payment amounts, payment status and subscription information.',
            'Technical information: IP addresses, browser and device information, application errors, security logs and advertising interactions.',
        ],
    },
    {
        title: '4. How We Use Your Information',
        paragraphs: [
            'We use your information to create and manage your account, provide agricultural services, manage subscriptions, process payments, deliver notifications and support communication between users.',
            'We also use information to maintain security, prevent fraud, moderate content, measure advertising performance, improve our services and comply with applicable legal obligations.',
        ],
    },
    {
        title: '5. Legal Basis for Processing',
        paragraphs: [
            'We process personal information where necessary to provide our services, comply with legal obligations, pursue legitimate interests that do not override your rights, or where you have provided valid consent.',
            'Where processing relies on consent, you may withdraw your consent without affecting the lawfulness of processing carried out before withdrawal.',
        ],
    },
    {
        title: '6. Third-Party Services',
        paragraphs: [
            'RoamAgro uses third-party service providers to support its operations. These include MongoDB Atlas for database storage, Render for hosting, Cloudinary for image storage and delivery, Google for authentication and advertising, Paystack for payments, Open-Meteo for weather information, email service providers and UptimeRobot for availability monitoring.',
            'Information may be shared with these providers where necessary to deliver their services. We may also disclose information where required by law or to protect the rights and safety of users.',
        ],
    },
    {
        title: '7. Information Visible to Other Users',
        paragraphs: [
            'Your profile information, Marketplace listings, agricultural tips, community posts, comments and other content you choose to share may be visible to other RoamAgro users.',
            'Personal farm management and financial records are not intended for general public access. Authorized personnel may access relevant information where necessary for their responsibilities.',
            'Please consider what personal information you include in content shared with other users.',
        ],
    },
    {
        title: '8. Advertising',
        paragraphs: [
            'RoamAgro uses its internal advertising system and Google AdSense to display advertisements.',
            'Our internal advertising system may collect advertisement impressions, clicks and related interaction information to measure campaign performance and provide reports to advertisers.',
            'Google and its advertising partners may use cookies, IP addresses, device information and similar technologies to deliver advertisements, measure performance and prevent fraudulent activity.',
            'Advertisements may be personalized or non-personalized depending on applicable requirements, consent and available preferences.',
            'Where consent is legally required, advertising technologies must be used in accordance with that consent.',
        ],
        links: [
            {
                label: 'How Google uses information from websites and apps',
                href: 'https://policies.google.com/technologies/partner-sites',
            },
            {
                label: 'Manage your Google advertising preferences',
                href: 'https://myadcenter.google.com/',
            },
        ],
    },
    {
        title: '9. Cookies and Local Storage',
        paragraphs: [
            'RoamAgro uses cookies, local storage and related browser technologies to support authentication, security, language preferences, appearance settings and application functionality.',
            'Google AdSense may use additional cookies and similar technologies for advertising purposes.',
            'You can manage cookies and location permissions through your browser or device settings. Disabling certain technologies may affect application functionality.',
        ],
    },
    {
        title: '10. Data Retention',
        paragraphs: [
            'We retain personal information only for as long as reasonably necessary for the purposes for which it was collected, subject to applicable legal obligations.',
            'Account information, farm records, Marketplace listings and community content are generally retained while required to provide the services or until deletion is requested or initiated.',
            'Certain information may be retained after account deletion where necessary for legal compliance, financial records, security, dispute resolution or backup recovery.',
        ],
    },
    {
        title: '11. Data Security',
        paragraphs: [
            'We use technical and organizational safeguards to protect personal information, including encrypted HTTPS connections, password hashing, authentication controls, access restrictions and security monitoring.',
            'No electronic storage or transmission method can guarantee absolute security. Users should protect their passwords and report suspected unauthorized access.',
        ],
    },
    {
        title: '12. International Data Transfers',
        paragraphs: [
            'Some third-party service providers may process or store personal information outside Nigeria.',
            'International transfers of personal information must be conducted in accordance with applicable data protection requirements and appropriate safeguards.',
        ],
    },
    {
        title: '13. Your Data Protection Rights',
        paragraphs: [
            'Subject to applicable law, you may have the right to access, correct, delete, restrict or object to the processing of your personal information, withdraw consent and request data portability.',
            'You may also have rights concerning decisions based solely on automated processing that significantly affect you.',
            'To exercise your rights, contact roamagro@gmail.com. We may need to verify your identity before processing your request.',
            'You may lodge a complaint with the Nigeria Data Protection Commission (NDPC).',
        ],
        links: [
            {
                label: 'Nigeria Data Protection Commission',
                href: 'https://ndpc.gov.ng/',
            },
        ],
    },
    {
        title: '14. Account Deletion',
        paragraphs: [
            'You can request account deletion through Settings, under Account Safety, by selecting Delete My Account.',
            'You may also contact roamagro@gmail.com to request account deletion or assistance without accessing the application.',
            'Information may be retained where necessary to satisfy legal obligations, maintain financial records, resolve disputes or protect security.',
        ],
    },
    {
        title: '15. Age Requirements',
        paragraphs: [
            'RoamAgro is intended for individuals aged 18 years and above.',
            'If we become aware that personal information has been collected from an individual below the required age, we will take appropriate steps in accordance with applicable law.',
        ],
    },
    {
        title: '16. Automated Processing',
        paragraphs: [
            'RoamAgro uses automated processes to support Marketplace sorting, weather information, notifications, subscription access and application security.',
        ],
    },
    {
        title: '17. Third-Party Links',
        paragraphs: [
            'RoamAgro may contain links to external websites or services. Their privacy practices are governed by their respective privacy policies.',
        ],
    },
    {
        title: '18. Changes to This Privacy Policy',
        paragraphs: [
            'We may update this Privacy Policy to reflect changes in our services, technology or legal requirements.',
            'Material changes will be communicated where required by applicable law.',
        ],
    },
    {
        title: '19. Contact Us',
        paragraphs: [
            'For questions, complaints or requests concerning your personal information, please contact RoamAgro.',
        ],
    },
];

const PrivacyPolicy = () => {
    const { t } = useTranslation();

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
                        {t('Privacy Policy')}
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
                        {t('Policy Version')}: 1.0
                    </Typography>
                </Box>

                <Alert severity="info">
                    {t(
                        'Draft Privacy Policy — pending final legal and operational verification.'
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
                                        (paragraph) => (
                                            <Typography
                                                key={paragraph}
                                                variant="body1"
                                                color="text.secondary"
                                                sx={{
                                                    lineHeight: 1.8,
                                                }}
                                            >
                                                {t(paragraph)}
                                            </Typography>
                                        )
                                    )}

                                    {section.links?.map(
                                        (link) => (
                                            <MuiLink
                                                key={link.href}
                                                href={link.href}
                                                target="_blank"
                                                rel="noopener noreferrer"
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

export default PrivacyPolicy;