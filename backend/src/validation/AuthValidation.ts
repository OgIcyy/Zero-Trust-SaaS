import joi from "joi";

export const registrationValidation = joi.object({
    email: joi.string().email().required(),
    password: joi.string().min(8).max(512).required(),
    confirmPassword: joi.string().valid(joi.ref('password')).required().messages({
        'any.only': 'Passwords do not match!'
    })
});

export const loginValidation = joi.object({
    email: joi.string().email().required(),
    password: joi.string().min(8).max(512).required(),
    twofaCode: joi.string().required()
})