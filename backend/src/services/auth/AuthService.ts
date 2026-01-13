import prisma from "../db/prisma";
import { User } from '@prisma/client';
import { conflictError } from "../../utils/errorrs";
import bcrypt from 'bcrypt';

interface CreateUser {
    email: string;
    password: string;
}

export const createUser = async (data: CreateUser): Promise<User> => {
    const existingUser = await prisma.user.findUnique({
        where: { email: data.email }
    });

    if ( existingUser ) {
        throw new conflictError('Account with that email already exists!')
    };

    const hashedPassword = await bcrypt.hash(data.password, 12);

    const user = await prisma.user.create({
        data: {
            email: data.email,
            password: hashedPassword,
            activeToken: crypto.randomUUID()
        }
    });
    
    return user;
};