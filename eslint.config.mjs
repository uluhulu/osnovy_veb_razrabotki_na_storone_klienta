import html from "eslint-plugin-html";
import js from "@eslint/js";

export default [
    js.configs.recommended,
    {
        files: ["**/*.js", "**/*.html"],
        plugins: {
            html
        },
        languageOptions: {
            ecmaVersion: "latest",
            sourceType: "module",
            globals: {
                window: "readonly",
                document: "readonly",
                FormData: "readonly",
                console: "readonly"
            }
        },
        rules: {
            "semi": ["error", "always"],
            "quotes": ["error", "single"],
            "no-unused-vars": "warn",
            "no-console": "off"
        }
    }
];