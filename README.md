# BrutalEats app (stage 2)

My backend repository: https://github.com/nangisme/short-course-project

## How to run

1. Start MongoDB, then the backend from stage 1: `npm run seed`, then `npm run dev` (http://localhost:3000)
2. In this folder: `npm install`
3. Copy `.env.example` to `.env`
4. `npm run dev`, then open http://localhost:5173

`npm run seed` deletes all data in the `brutaleats` database, then adds the sample data.

## Which style I used

Options API or Composition API: Composition API

## Structure

- `views/`: one file for each screen
- `components/`: small parts that screens share
- `composables/`: shared logic for loading data, lists with pages, and save or delete actions
- `stores/`: the cart (Pinia)
- `services/`: all requests to the API
- `router/`: the routes
- `utils/`: formats and select options
