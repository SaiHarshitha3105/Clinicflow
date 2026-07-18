ClinicFlow 

ClinicFlow is a real-time, multi-tenant clinic management system designed to streamline the connection between hospital receptionists and doctors. 

Key Features

*   **Real-Time Queue Management:** When a receptionist registers a patient, the doctor's dashboard updates instantly without needing to refresh the page (powered by Socket.IO).
*   **Role-Based Dashboards:** Separate, secure interfaces for System Admins, Clinic Receptionists, and Doctors.
*   **Live Analytics:** Doctors can view patient flow metrics, daily appointments, and historical data instantly.
*   **Emergency Overrides:** Dedicated alerts for emergency situations that prioritize patients immediately.
*   **Secure Access:** Multi-tenant architecture utilizing unique "Clinic Access Codes" to ensure data remains strictly isolated between different hospitals.

Technology Stack

*   **Frontend:** Next.js, React, Tailwind CSS
*   **Backend:** Node.js, Express.js
*   **Database:** MongoDB
*   **Real-Time Communication:** WebSockets (Socket.IO)
