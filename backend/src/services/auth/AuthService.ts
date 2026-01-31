import "dotenv/config";
import prisma from "../db/prisma";
import { CreateUser, userFoundByEmail, logOutUser, loggedOutUser, logInUser, FindUserByEmail, LoggedInUser } from "../../types/userTypes";
import { User } from '@prisma/client';
import { conflictError, notFoundError, doestNotMatchError, validationError} from "../../utils/errorrs";
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

//Generete JWT Token
function generateJWTToken(userId: string) {
    return jwt.sign({ userId: userId }, process.env.JWT_SECRET!, { expiresIn: '1h'});
};

// Verify JWT Token
function verifyJWTToken(token: string) {
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET!);

        return decoded;
    } catch (err) {
        throw new validationError('Expired JWT token please sign in again!');
    }
};

// function for signing in a user 
async function signInUser(userId: User): Promise<LoggedInUser> {
    
    const usersAuthToken = generateJWTToken(userId.id);

    const updatedUser = await prisma.user.update({
        where: { id: userId.id },
        data: { activeToken: usersAuthToken },
        omit: {
            password: true,
        }
    });

    return {
        id: updatedUser.id,
        email: updatedUser.email,
        AuthToken: usersAuthToken,
    };
};

// Function for finder a user by email or user id
async function findUserBy(field: 'email' | 'id', value: string) {
    if (field === 'email') {
        return await prisma.user.findUnique({
            where: { email: value }
        });
    } else {
        return await prisma.user.findUnique({
            where: { id: value }
        });
    }
};

// Service function for creating a user and automatically signing them in
export const createUser = async (data: CreateUser): Promise<LoggedInUser> => {
    const existingUser = await findUserBy('email', data.email);

    if ( existingUser ) {
        throw new conflictError('Account with that email already exists!')
    };

    const hashedPassword = await bcrypt.hash(data.password, 12);

    const user = await prisma.user.create({
        data: {
            email: data.email,
            password: hashedPassword
        }
    });   

    return await signInUser(user);
};

// Service function for signing in a user 
export const login = async (data: logInUser): Promise<LoggedInUser> => {
    // Checks if the user exists or not
    const existingUser = await findUserBy('email', data.email);

    if ( !existingUser ) {
        throw new notFoundError('Login Failed incorrect email or password!')
    };
    // Compares plain text password to stored users hasehd password
    const comparedPassword = await bcrypt.compare(data.password, existingUser.password);

    if ( !comparedPassword) {
        throw new doestNotMatchError('Login Failed incorrect email or password');
    }

    return await signInUser(existingUser);
};

// Service function for signing out a user 
export const logOut = async (data: logOutUser): Promise<loggedOutUser> => {
    if (!data.User.activeToken) {
        throw new validationError('User does not have an active token!');
    }

    await prisma.user.update({
        where: { activeToken: data.User.activeToken},
        data: { activeToken: null}
    });

    return {
        message: 'User successfully signed out!',
    }
};


// Serivce function for finding a user by email
export const findUserByEmail = async (data: FindUserByEmail): Promise<userFoundByEmail> => {
    const existingUser = await findUserBy('email', data.email);

    if ( !existingUser ) {
        throw new notFoundError('Account with that email does not exist!')
    };

    return {
        id: existingUser.id,
        email: existingUser.email,
        activeToken: existingUser.activeToken,
    }
};