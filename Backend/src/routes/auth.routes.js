const { Router } = require("express");

const authController = require("../controllers/auth.controller");
const authMiddleware = require("../middlewares/auth.middleware");

const authRouter = Router();

/*
|--------------------------------------------------------------------------
| Register
|--------------------------------------------------------------------------
| POST /api/auth/register
*/

authRouter.post(
    "/register",
    authController.registerUserController
);

/*
|--------------------------------------------------------------------------
| Login
|--------------------------------------------------------------------------
| POST /api/auth/login
*/

authRouter.post(
    "/login",
    authController.loginUserController
);

/*
|--------------------------------------------------------------------------
| Logout
|--------------------------------------------------------------------------
| GET /api/auth/logout
*/

authRouter.get(
    "/logout",
    authController.logoutUserController
);

/*
|--------------------------------------------------------------------------
| Get Current User
|--------------------------------------------------------------------------
| GET /api/auth/get-me
*/

authRouter.get(
    "/get-me",
    authMiddleware.authUser,
    authController.getMeController
);

module.exports = authRouter;