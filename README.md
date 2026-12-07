# Study Desk — Online Assignment Portal

A front-end academic assignment management web application built with React and Vite, designed with a warm, low-eye-strain "Study Desk" paper aesthetic.

**Live Demo:** [https://harmonious-sunburst-71d626.netlify.app](https://harmonious-sunburst-71d626.netlify.app)

---

## Demo Login Credentials

Use these accounts to test both role-based dashboards:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Student** | `student@studydesk.edu` | `student123` |
| **Teacher** | `teacher@studydesk.edu` | `teacher123` |

---

## Key Features

* **Role-Based Dashboards:** Separate views and permissions for Students (viewing assignments and uploading submissions) and Teachers (creating assignments, updating review statuses, and adding feedback notes).
* **Due-Date Sorting & Filtering:** Filter assignments by status and sort chronologically by deadline.
* **Client-Side Persistence:** Saves assignments, submission states, and teacher notes in `localStorage` so progress persists across page refreshes.
* **Responsive Paper UI:** Custom CSS layout featuring warm paper tones, olive and terracotta accents, and mobile-friendly breakpoints.

---

## Tech Stack

* **Frontend:** React, JavaScript (ES6+), HTML5, CSS3
* **Build Tool:** Vite
* **Deployment:** Netlify

---

## Run Locally

1. Clone the repository:
   ```bash
   git clone [https://github.com/manjeetkaur11/assignment-portal.git](https://github.com/manjeetkaur11/assignment-portal.git)
   cd assignment-portal

2. Install dependencies and start the development server:
   ```bash
   npm install
   npm run dev

