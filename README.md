# React + Vite


# Kanban Todo List Project

## 🌐 Project Link

## note that project data not loaded pefore run server locally 

https://kanban-todolist.netlify.app/

## 📦 Installation Guide

### 1. Clone the Repository
If you want to run the project locally, clone the repository or download it as ZIP:

git clone <repo-link>

## 2- Run the following command to install all required packages:
npm install

## 3- This project uses JSON Server for mock backend data.
Run:
npm run server
npx json-server --watch db.json --port 4000

## 4- Open another terminal window and run:
npm run dev

## 5-Then open your browser and visit:
http://localhost:5173

Notes
Make sure Node.js is installed on your machine.
If you face any issue, try deleting node_modules and reinstalling dependencies:
rm -rf node_modules
npm install

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
