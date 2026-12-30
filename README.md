# Personal Portfolio

A modern, responsive personal portfolio website built with React and Vite. This project showcases my skills, projects, and experience in a visually appealing and interactive way.

## 🚀 Features

-   **Responsive Design**: Fully responsive layout that looks great on all devices (Desktop, Tablet, Mobile).
-   **Modern UI/UX**: Clean and professional design with smooth animations using Framer Motion.
-   **First-visit splash**: On the first direct homepage visit in a tab, Three.js opens a fan of engraved lines around the V mark. Tap, scroll, or press a key to skip. Without WebGL 2 the vector mark stands alone; reduced motion skips the splash.
-   **Homepage background**: A folding field of fine lines follows the light and dark themes. Pause or resume it in the top bar. Reduced motion and browsers without WebGL 2 keep the original background.
-   **Interactive Elements**: Engaging hover effects, smooth scrolling, and dynamic content.
-   **Contact Form**: Functional contact form integrated with EmailJS for direct messaging.
-   **Project Showcase**: Dedicated section to display projects with descriptions and links.
-   **Experience Timeline**: Visual timeline of professional experience.
-   **Resume Download**: Easy access to download my resume.

## 🛠️ Tech Stack

-   **Frontend Framework**: [React](https://react.dev/)
-   **Build Tool**: [Vite](https://vitejs.dev/)
-   **Styling**: CSS3 (Custom properties, Flexbox, Grid), Glassmorphism effects
-   **Animations**: [Framer Motion](https://www.framer.com/motion/) and [Three.js](https://threejs.org/) with WebGL 2
-   **Routing**: [React Router](https://reactrouter.com/)
-   **Icons**: [React Icons](https://react-icons.github.io/react-icons/)
-   **Email Service**: [EmailJS](https://www.emailjs.com/)
-   **PDF Handling**: [React PDF](https://react-pdf.org/) (for resume processing if applicable)

## 📦 Getting Started

Follow these steps to get a local copy up and running.

### Prerequisites

-   Node.js (v14 or higher)
-   npm (v6 or higher)

### Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/yourusername/portfolio-app.git
    cd portfolio-app
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Set up Environment Variables**
    Create a `.env` file in the root directory and add your EmailJS credentials:
    ```env
    VITE_EMAILJS_SERVICE_ID=your_service_id
    VITE_EMAILJS_TEMPLATE_ID=your_template_id
    VITE_EMAILJS_PUBLIC_KEY=your_public_key
    ```

4.  **Start the development server**
    ```bash
    npm run dev
    ```

## 📜 Scripts

-   `npm run dev`: Starts the development server.
-   `npm run build`: Builds the app for production.
-   `npm run lint`: Runs ESLint to check for code quality issues.
-   `npm run preview`: Locally preview the production build.

## Portfolio content

The public profile and case-study defaults live in [`lib/data`](./lib/data). Existing SQLite installs use their Studio content; content migrations run on application startup.

In **Studio → Settings**, **Identity → Name** sets the hero title and **Hero → Headline** sets the statement beneath it. The top bar and mobile menu use the splash's V mark as the Home link.

**Studio → Skills** manages the Tools marquee and its categories. **Studio → Capabilities** manages the separate groups under **How I work**, including Applied AI.

In **Studio → Credentials**, choose **Certification**, **Course**, or **Award** to place an entry in the matching portfolio group. For a certification or course, paste the public verification or completion link into **Credential URL** and save. Only the title and its arrow open the link in a new tab. Clear the field to remove the link without removing the entry.

Regenerate the Foody Shopy product illustration with `node scripts/generate-covers.mjs foody-shopy-showcase.webp`, and the main social preview with `node scripts/generate-og.mjs`.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👤 Author

**Vijay Akash M**

-   [Email](mailto:VijayAkash248@gmail.com)
-   [LinkedIn](https://www.linkedin.com/in/vj-ak)
-   [GitHub](https://github.com/vj-ak)
-   [Twitter](https://x.com/x_vj_ak)
