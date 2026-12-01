# React + TypeScript + Vite

## بيانات العرض التوضيحي

صفحة الخدمات تدعم مستودعين منفصلين:

- `mock`: المستودع التجريبي الافتراضي، ويحفظ التغييرات في `localStorage` بواسطة المفتاح `min-ela:mock-services:v1`.
- `api`: مستودع Axios الحقيقي المستند إلى Swagger.

التبديل يتم من إعداد مركزي واحد عبر `VITE_SERVICES_DATA_SOURCE=mock|api` في ملف البيئة أو في `src/shared/config/servicesDataSource.ts`.

Mock Services يدعم القائمة والبحث والفلترة والإنشاء والتعديل وتفعيل/تعطيل الخدمة، إنشاء مسودة جديدة أو نسخ مسودة سابقة، تعديل bookingMode، استبدال المكونات، النشر وإلغاء المسودة.

لا يمكن تنفيذ حذف خدمة في Mock لأن Swagger الجديد لا يحتوي مسار حذف للخدمة. `DELETE` مدعوم فقط لإلغاء مسودة إصدار عند المسودة الفعلية، ولا يستخدم بيانات أو حقولاً خارج Swagger.

## طبقة API المستندة إلى Swagger

- أنواع الـschemas والطلبات موجودة في `src/shared/types`.
- عميل Axios ومعالجة أخطاء الطلبات المشتركة موجودان في `src/shared/api`.
- عنوان الأساس الافتراضي هو `/api/v1` كما في Swagger. يمكن تغييره عبر `VITE_API_BASE_URL`.
- يمكن تزويد API برمز Auth0 عبر `VITE_API_ACCESS_TOKEN`. لا تحفظ الرموز في Git؛ ملف `.env.local` محمي بواسطة `.gitignore`.
- كل مجال لديه API ومفاتيح React Query في `src/features/<feature>/api`.
- يستخدم Swagger مصادقة Bearer، ويمكن تمرير الرمز عبر `setApiAccessToken`. لا يعرّف Swagger مسار تسجيل دخول، لذلك ما زال تسجيل الدخول الحالي تجريبياً ولا ينشئ رمزاً.
- صفحات العمليات والخدمات تستمر باستخدام بيانات العرض التجريبية إلى أن يتوفر الباك إند؛ استدعاءات Axios جاهزة في ملفات API الخاصة بكل مجال.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

You can also install [eslint-plugin-react-x](https://npmx.dev/package/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://npmx.dev/package/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```
