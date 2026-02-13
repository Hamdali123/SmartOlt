# **App Name**: FiberLink Manager

## Core Features:

- Authentication: Secure role-based authentication (Admin, Technician, Customer) using Firebase Authentication.
- Admin Dashboard: Display key metrics (total OLTs, ONUs, customers, active/offline status) with real-time monitoring graphs and activity logs.
- OLT Management: Add, edit, and delete OLTs with details like IP address, SNMP community, brand, and online/offline status.
- ONU Management: Automatically detect ONUs, manually add ONUs, bind ONUs to customers, and monitor online/offline status and power levels (RX/TX).
- Customer Management: Add, update, and manage customer profiles, internet packages, pricing, active/suspended status, payment history, and PPPoE credentials.
- Automated Billing: Automatically generate invoices, send payment notifications, suspend accounts for late payments, track payment history, and export PDF invoices.
- Predictive Network Monitoring: Monitor real-time ONU status, traffic, bandwidth usage, and alarm conditions with WebSocket. The AI tool uses past outage information and real-time network metrics to predict potential future outages.

## Style Guidelines:

- Primary color: Deep blue (#2962FF) to convey trust and stability.
- Background color: Light gray (#F0F4F8) for a clean and modern interface.
- Accent color: Electric purple (#8E44AD) to draw attention to important actions.
- Body font: 'Inter' (sans-serif) for clean, readable text.
- Headline font: 'Space Grotesk' (sans-serif) for a tech-focused feel.
- Use modern, minimalist icons to represent different OLT/ONU statuses and functionalities.
- Modern dashboard layout with sidebar navigation, optimized for both desktop and mobile views.