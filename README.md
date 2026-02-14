# FiberLink Manager

FiberLink Manager is a comprehensive, AI-powered web application designed to help you manage your fiber optic network (FTTH) with ease. It provides tools for managing Optical Line Terminals (OLTs), Optical Network Units (ONUs), customers, billing, and includes predictive monitoring capabilities.

This project is built with Next.js, Firebase (Firestore & Auth), and Genkit for AI features.

## Prerequisites

Before you begin, ensure you have the following installed:
*   [Node.js](https://nodejs.org/) (version 20 or later recommended)
*   [npm](https://www.npmjs.com/)
*   [Firebase CLI](https://firebase.google.com/docs/cli#install_the_cli):
    ```bash
    npm install -g firebase-tools
    ```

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

### 1. Firebase Project

The Firebase configuration for this project is already included in `src/firebase/config.ts`. It will connect to the Firebase project associated with this codebase.

**Important:** The database used is **Firebase Firestore**. This is a cloud database and is separate from where the application code is hosted. Whether you run the app locally or deploy it, it will always connect to the same central Firestore database defined in the configuration.

### 2. AI Features (Genkit)

The application uses Google's Generative AI for features like "Predictive Monitoring". To enable these features, you need to provide a Google AI API key.

1.  Create a new file named `.env` in the root of your project directory.
2.  Add your API key to the `.env` file like this:

    ```
    GEMINI_API_KEY=your_google_ai_api_key_here
    ```

    You can get a free API key from [Google AI Studio](https://aistudio.google.com/app/apikey).

## Creating Admin & Boss Users

To get full Admin or Boss access to the application, you must manually create a user and assign them a role in the Firebase console. This is a secure, one-time setup for each privileged user.

1.  **Create a User Account:**
    *   Go to your [Firebase Console](https://console.firebase.google.com/).
    *   Select your project.
    *   Navigate to **Build > Authentication**.
    *   Click on the **"Add user"** button and create an account with an email and password.
    *   Once created, copy the **User UID** for that account (it looks like a long random string of characters).

2.  **Assign the Role in Firestore:**
    *   In the Firebase Console, navigate to **Build > Firestore Database**.
    *   To create an **Admin**:
        *   Click **"+ Start collection"**.
        *   Enter `roles_admin` as the Collection ID.
        *   Click **"Next"**.
        *   Paste the **User UID** you copied earlier into the **"Document ID"** field.
        *   You can leave the fields inside the document empty. Click **"Save"**.
    *   To create a **Boss**:
        *   Follow the same steps, but use `roles_boss` as the Collection ID.

Now, when you log in to the application using the email and password for that user, you will have Admin or Boss privileges.

## Running the Application Locally

Once you have completed the installation and configuration, you can run the application in development mode:

```bash
npm run dev
```

This will start the Next.js development server, typically on `http://localhost:9003`.

## Deployment (Remote Access)

This application is configured for easy deployment using **Firebase App Hosting**. This is the recommended way to make your application accessible from anywhere using a public URL, and it's more secure and robust than exposing a local server via an IP public.

1.  **Login to Firebase CLI:**
    Run this command in your terminal and follow the prompts to log in to your Google account.
    ```bash
    firebase login
    ```

2.  **Deploy the Application:**
    From the root directory of your project, run the following command:
    ```bash
    firebase deploy --only hosting
    ```
    Firebase will build your application for production, upload it, and provide you with a public URL (e.g., `https://<your-project-id>.web.app`). Your application is now live and can be accessed remotely.

## Connecting to Your Hardware (OLT)

The logic for connecting to your physical OLT devices is located in `src/ai/flows/detect-pending-onus.ts`.

This file contains the code to communicate with your OLTs using the SNMP protocol to auto-detect new ONUs. The IP address and SNMP community string for each OLT are pulled from the data you enter in the "OLT Management" page of the application. The system is designed to use different SNMP OIDs based on the "Brand" you select for each OLT, with support for major brands like Huawei, ZTE, and Fiberhome.
