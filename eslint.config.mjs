import globals from "globals";
import pluginJs from "@eslint/js";

export default [
  {
    // Указываем, какие файлы проверять
    files: ["**/*.js", "**/*.mjs"],
    languageOptions: { 
      // Определяем глобальные переменные (window, document, fetch)
      globals: {
        ...globals.browser
      },
      ecmaVersion: "latest",
      sourceType: "module",
    }
  },
  // Используем рекомендуемые правила ESLint
  pluginJs.configs.recommended,
  {
    // Твои кастомные правила
    rules: {
      "no-unused-vars": "warn",      // Неиспользуемые переменные — только предупреждение
      "no-console": "off",           // Разрешаем console.log (полезно для отладки лабы)
      "semi": ["error", "always"],   // Обязательные точки с запятой
      "quotes": ["error", "single"], // Одинарные кавычки
      "prefer-const": "error",       // Если переменная не переназначается, требовать const
      "curly": "error"               // Обязательные фигурные скобки для if/while
    }
  }
];