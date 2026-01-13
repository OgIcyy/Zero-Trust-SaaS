import prisma from "../db/prisma";
import { User } from '@prisma/client';
import { conflictError, notFoundError } from "../../utils/errorrs";
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

interface CreateUser {
    email: string;
    password: string;
}

interface FindUserByEmail {
    email: string;
}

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
} 

export const createUser = async (data: CreateUser): Promise<User> => {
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
    
    return user;
};

export const findUserByEmail = async (data: FindUserByEmail): Promise<User> => {
    const existingUser = await findUserBy('email', data.email);

    if ( !existingUser ) {
        throw new notFoundError('Account with that email does not exist!')
    };

   return existingUser;
}