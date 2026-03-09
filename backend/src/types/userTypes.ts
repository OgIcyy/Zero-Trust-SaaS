import { User } from '@prisma/client';

// Data Interfaces
export interface CreateUser {
    email: string;
    password: string;
    confirmPassword: string;
}

export interface CreatedUser {
    email: string;
}

export interface logInUser {
    email: string;
    password: string;
    twofaCode: string;
}

export interface logOutUser {
    User: User;
}

export interface LoggedInUser {
    id: string,
    email: string,
    AuthToken: string;
}

export interface loggedOutUser {
    message: string,
}

export interface FindUserByEmail {
    email: string;
}

export interface userFoundByEmail {
    id: string;
    email: string;
    activeToken: string | null;
}