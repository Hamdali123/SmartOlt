# FiberLink Manager

FiberLink Manager is a comprehensive, AI-powered web application designed to help you manage your fiber optic network (FTTH) with ease. It provides tools for managing Optical Line Terminals (OLTs), Optical Network Units (ONUs), customers, billing, and includes predictive monitoring capabilities.

This project is built with Next.js, Firebase (Firestore & Auth), and Genkit for AI features.

## Prerequisites

Before you begin, ensure you have the following installed:
*   [Node.js](https://nodejs.org/) (version 20 or later recommended)
*   [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)

## Installation

Follow these steps to get your development environment set up after cloning the repository.

1.  **Clone the repository:**
    ```bash
    git clone <your-github-repository-url>
    cd <repository-name>
    ```

2.  **Install dependencies:**
    This command will install all the necessary packages defined in `package.json`.
    ```bash
    npm install
    ```

## Configuration

### 1. Firebase Setup

The Firebase configuration for this project is already included in `src/firebase/config.ts`. When you clone this repository, it will connect to the same Firebase project used during development.

**Important:** The security of your data is handled by Firestore Security Rules (`firestore.rules`), which control data access based on user roles (Admin, Technician, Customer). To get full Admin access, you must add your user ID to the `roles_admin` collection in your Firestore database.

### 2. AI Features (Genkit)

The application uses Google's Generative AI for features like "Predictive Monitoring". To enable these features, you need to provide a Google AI API key.

1.  Create a new file named `.env` in the root of your project directory.
2.  Add your API key to the `.env` file like this:

    ```
    GEMINI_API_KEY=your_google_ai_api_key_here
    ```

    You can get a free API key from [Google AI Studio](https://aistudio.google.com/app/apikey).

## Running the Application

Once you have completed the installation and configuration, you can run the application with a single command:

```bash
npm run dev
```

This will start the Next.js development server, typically on `http://localhost:9003`. You can now open this URL in your web browser to use the application.

## Connecting to Your Hardware (OLT)

The logic for connecting to your physical OLT devices is located in:
`src/ai/flows/detect-pending-onus.ts`

This file contains the code to communicate with your OLTs using the SNMP protocol to auto-detect new ONUs. The IP address and SNMP community string for each OLT are pulled from the data you enter in the "OLT Management" page of the application. The system is designed to use different SNMP OIDs based on the "Brand" you select for each OLT, with support for major brands like Huawei, ZTE, and Fiberhome.
