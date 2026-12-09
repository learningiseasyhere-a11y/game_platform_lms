const MARKDOWN_PAGES: Record<string, string> = {
  "/": `# XYZSoftware Interactive Learning Platform

> Interactive game-based learning platform for school students with single-device security, multi-language activities, and instant progress tracking.

## Key Features

- **Free Stage 1 Demo**: Every registered student can try Stage 1 activities immediately before subscribing.
- **Multi-Language Activities**: Switch activity language seamlessly inside the interactive player.
- **Auto Checkpoint Sync**: Student progress saves automatically at every stage and checkpoint.
- **Single-Device Protection**: Each student account is bound to an authorized study laptop to prevent unauthorized sharing.
- **Refer & Earn**: Students can share invite links and apply partner or referral discounts at checkout.
- **Public Support Helpdesk**: Submit a ticket or track live ticket status at [Helpdesk](https://lms.xyzsoftware.in/helpdesk).

## How It Works

1. **Create Free Account**: Register at [Register](https://lms.xyzsoftware.in/register) with your class and school details.
2. **Play Stage 1 Free**: Launch the interactive adventure from your dashboard and track checkpoints.
3. **Unlock Full Class Access**: Subscribe via Razorpay checkout with coupon or referral discounts.

## Important Links

- [About XYZSoftware](https://lms.xyzsoftware.in/about)
- [Contact Us](https://lms.xyzsoftware.in/contact)
- [Terms & Conditions](https://lms.xyzsoftware.in/terms)
- [Privacy Policy](https://lms.xyzsoftware.in/privacy)
- [Support Helpdesk](https://lms.xyzsoftware.in/helpdesk)
- [Student Login](https://lms.xyzsoftware.in/login)
- [Student Registration](https://lms.xyzsoftware.in/register)

## Contact

- Email: support@xyzsoftware.in
- Website: https://lms.xyzsoftware.in
`,
  "/about": `# About XYZSoftware

XYZSoftware builds interactive, game-based learning experiences for school students. Our Learning Management System (LMS) combines engaging visual activities, multi-language support, automatic checkpoint progress tracking, and single-device account security.

## Mission

Make foundational school concepts fun, accessible, and measurable for students across classes and languages.

## Links

- [Home](https://lms.xyzsoftware.in/)
- [Contact](https://lms.xyzsoftware.in/contact)
- [Terms & Conditions](https://lms.xyzsoftware.in/terms)
- [Privacy Policy](https://lms.xyzsoftware.in/privacy)
`,
  "/contact": `# Contact XYZSoftware

Need help with student registration, device binding, subscriptions, or technical issues?

- **Support Email**: support@xyzsoftware.in
- **Helpdesk Portal**: https://lms.xyzsoftware.in/helpdesk
- **Platform URL**: https://lms.xyzsoftware.in

## Links

- [Home](https://lms.xyzsoftware.in/)
- [About](https://lms.xyzsoftware.in/about)
- [Terms & Conditions](https://lms.xyzsoftware.in/terms)
`,
  "/terms": `# Terms & Conditions — XYZSoftware LMS

By accessing or using XYZSoftware Interactive Learning Platform (https://lms.xyzsoftware.in), you agree to the following terms:

1. **Student Accounts & Single-Device Binding**: Student accounts are intended for individual learners and are bound to an authorized study device. Device reset requests can be submitted through the Helpdesk.
2. **Free Demo & Paid Subscriptions**: Stage 1 activities are available as a free demo. Full class access requires an active subscription purchased through authorized Razorpay checkout.
3. **Acceptable Use**: Users must not attempt to bypass device locks, share credentials, or interfere with platform security.
4. **Support**: For billing, account, or technical assistance, contact support@xyzsoftware.in or visit https://lms.xyzsoftware.in/helpdesk.
`,
  "/privacy": `# Privacy Policy — XYZSoftware LMS

XYZSoftware respects student privacy and collects only the information needed to deliver personalized class activities, progress tracking, device security, and support.

- **Data Collected**: Name, email, mobile number, school/class details, learning progress checkpoints, and device verification metadata.
- **Contact**: For privacy questions or data requests, email support@xyzsoftware.in.
`,
  "/helpdesk": `# XYZSoftware Helpdesk

Submit a support ticket or track an existing ticket without logging in at https://lms.xyzsoftware.in/helpdesk, or email support@xyzsoftware.in.
`,
  "/login": `# Student Login — XYZSoftware LMS

Sign in to your student account at https://lms.xyzsoftware.in/login.
`,
  "/register": `# Student Registration — XYZSoftware LMS

Create a free student account and start Stage 1 at https://lms.xyzsoftware.in/register.
`,
};

export function getMarkdownForPath(pathname: string): string | null {
  const normalized = pathname !== "/" && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
  return MARKDOWN_PAGES[normalized] ?? null;
}
