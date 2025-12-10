/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
        './src/components/**/*.{js,ts,jsx,tsx,mdx}',
        './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        extend: {
            colors: {
                primary: '#4f46e5', // Indigo 600 (Professional Blue)
                secondary: '#64748b', // Slate 500 (Neutral Text)
                accent: '#10b981', // Emerald 500 (Success/Start)
                danger: '#ef4444', // Red 500 (End/Error)
                background: '#f8fafc', // Slate 50 (Clean Light Background)
                surface: '#ffffff', // White
                border: '#e2e8f0', // Slate 200 (Subtle Border)
                text: '#0f172a', // Slate 900 (High Contrast Text)
            },
        },
    },
    plugins: [],
}
