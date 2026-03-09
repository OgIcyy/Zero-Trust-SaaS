import { Router, Request, Response } from 'express';
import { CreateUser, CreatedUser, logInUser, LoggedInUser} from "../types/userTypes";
import {
    registrationValidation,
    loginValidation,
} from '../validation/AuthValidation';
import { createUser, login, findUserByEmail, verify2Fa } from "../services/auth/AuthService";
import prisma from '../services/db/prisma';

const router = Router();

router.post('/register', async (req: Request<{}, {}, CreateUser>, res: Response<CreatedUser | { error: string }>) => {
    try {
        const { error } = registrationValidation.validate(req.body);

        if ( error ) {
            return res.status(400).json({
                error: error.details[0].message
            })
        };

        const { email, password, confirmPassword } = req.body;

        const normalizeEmail = email.trim().toLowerCase();

        try {
            const existingUser = await findUserByEmail({ email: normalizeEmail });
            if ( existingUser ) {
                return res.status(400).json({
                    error: "An account with that email already exists!"
                })
            }
        } catch {
            // User not found — this is expected for registration, continue
        }

        const newUser = await createUser({ email: normalizeEmail, password, confirmPassword });
        return res.status(200).json(newUser);
    } catch ( error ){
        const errorMessage = error instanceof Error ? error.message : 'failed to create user';
        res.status(500).json({
            error: errorMessage
        })
    }
});

router.post('/login', async (req: Request<{}, {}, logInUser>, res: Response<LoggedInUser | { error: string }>) => {
    try {
        const { error } = loginValidation.validate(req.body);

        if ( error ) {
            return res.status(400).json({
                error: error.details[0].message
            })
        };

        const { email, password, twofaCode } = req.body;

        const normalizeEmail = email.trim().toLowerCase();

        const existingUser = await findUserByEmail({ email: normalizeEmail });
        
        if ( !existingUser ) {
            return res.status(400).json({
                error: "Invalid email or password!" 
            })
        };

        const result = await login({ email: normalizeEmail, password, twofaCode });
        return res.status(200).json(result);
    } catch ( error ) {
        const errorMessage = error instanceof Error ? error.message : 'failed to login user';
        res.status(500).json({
            error: errorMessage
        });
    }
});

router.post('/verify-2fa', async (req: Request<{}, {}, { userId: string, twofaCode: string }>, res: Response<LoggedInUser | { error: string }>) => {
    try {
        const { userId, twofaCode } = req.body;

        if ( !userId || !twofaCode ) {
            return res.status(400).json({
                error: 'User ID and 2FA code are required'
            });
        };

        const user = await prisma.user.findUnique({
            where: { id: userId }
        });

        if ( !user ) {
            return res.status(400).json({
                error: 'User not found'
            });
        };

        const result = await verify2Fa(user, twofaCode);
        return res.status(200).json(result);
    } catch ( error ) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to verify 2FA';
        res.status(500).json({
            error: errorMessage
        });
    }
});

export default router;