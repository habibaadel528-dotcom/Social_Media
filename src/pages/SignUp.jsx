import React, { useState } from 'react'
import { Input, Button, Alert, addToast } from "@heroui/react";
import { useForm } from 'react-hook-form';
import { regex } from '../Validation/regex';
import { calculateAge } from '../helpers/calcdate';
import * as zod from "zod";
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, Link } from 'react-router-dom';
import { apiServices } from '../Services/api'
import { motion, AnimatePresence } from 'framer-motion';

export default function SignUp() {
    const [isLoading, setIsLoading] = useState(false)
    const [errMsg, setErrMsg] = useState("")
    const navigate = useNavigate()

    const schema = zod.object({
        name: zod.string()
            .nonempty("Name is required")
            .min(2, "Name must be at least 2 characters")
            .max(50, "Name must be at most 50 characters"),
        email: zod.string()
            .nonempty("Email is required")
            .regex(regex.email, "Enter valid Email"),
        password: zod.string()
            .nonempty("Password is required")
            .regex(regex.password, "Password must be strong"),
        rePassword: zod.string()
            .nonempty("Confirm Password is required"),
        phone: zod.string().optional(),
        dateOfBirth: zod.string()
            .nonempty("Birth Date is required")
            .refine((date) => calculateAge(date) >= 18, "Age must be more than or equal to 18"),
        gender: zod.string()
            .nonempty("Gender is required")
    }).refine((data) => data.password === data.rePassword, {
        message: "Passwords must match",
        path: ["rePassword"],
    });

    const { handleSubmit, register, formState: { errors } } = useForm({
        resolver: zodResolver(schema)
    })

    async function signUp(registerData) {
        setIsLoading(true)
        setErrMsg("")
        try {
            await apiServices.signUp(registerData)
            addToast({
                title: "Success",
                description: "Account Created Successfully",
                color: "success"
            })
            navigate("/signin")
        } catch (error) {
            setErrMsg(error.response?.data?.error || error.message);
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="min-h-screen w-full bg-[#0F172A] flex items-center justify-center p-4 sm:p-6 overflow-hidden relative">
           
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-fb-blue/20 rounded-full blur-[120px] animate-pulse"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }}></div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="max-w-[1100px] w-full grid lg:grid-cols-2 gap-12 items-center relative z-10"
            >
                
                <div className="hidden lg:flex flex-col gap-8 text-white">
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3, duration: 0.8 }}
                    >
                        <div className="w-16 h-16 bg-fb-blue rounded-full flex items-center justify-center mb-6 shadow-xl shadow-fb-blue/20">
                            <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14.5v-9l6 4.5-6 4.5z" />
                            </svg>
                        </div>
                        <h1 className="text-7xl font-black tracking-tighter mb-4 bg-gradient-to-r from-white via-white/90 to-fb-blue bg-clip-text text-transparent">
                            Join Platform
                        </h1>
                        <p className="text-2xl text-slate-400 font-medium leading-relaxed max-w-[480px]">
                            Connect with millions of professionals. Start your journey today.
                        </p>
                    </motion.div>

                    <div className="space-y-4">
                        {[
                            { title: "Fast Setup", desc: "Create your profile in 30 seconds" },
                            { title: "Network", desc: "Access the largest professional circle" },
                            { title: "Impact", desc: "Share your ideas with the world" }
                        ].map((item, i) => (
                            <motion.div
                                key={item.title}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.5 + (i * 0.1) }}
                                className="flex gap-4 items-start"
                            >
                                <div className="mt-1 w-5 h-5 rounded-full bg-fb-blue/20 flex items-center justify-center text-fb-blue">
                                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" /></svg>
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-200">{item.title}</h4>
                                    <p className="text-slate-400 text-sm">{item.desc}</p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>

                
                <motion.div
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4, duration: 0.8 }}
                    className="w-full flex justify-center lg:justify-end"
                >
                    <div className="bg-white rounded-[2.5rem] shadow-2xl p-8 sm:p-10 w-full max-w-[520px] relative overflow-hidden">
                        <div className="mb-8">
                            <h2 className="text-3xl font-black text-slate-900 mb-2">Create Account</h2>
                            <p className="text-slate-500 font-medium">Step into your digital professional space</p>
                        </div>

                        <form onSubmit={handleSubmit(signUp)} className="space-y-4">
                            <AnimatePresence>
                                {errMsg && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                    >
                                        <Alert color="danger" variant="flat" size="sm" className="rounded-xl border-none font-bold">
                                            {errMsg}
                                        </Alert>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <div className="grid grid-cols-2 gap-4">
                                <Input
                                    {...register("name")}
                                    label="Full Name"
                                    placeholder="John Doe"
                                    labelPlacement="outside"
                                    variant="bordered"
                                    isDisabled={isLoading}
                                    isInvalid={!!errors.name}
                                    errorMessage={errors.name?.message}
                                    classNames={{
                                        inputWrapper: "border-slate-200 focus-within:border-fb-blue rounded-xl",
                                        label: "text-slate-700 font-bold mb-1"
                                    }}
                                />
                                <Input
                                    {...register("email")}
                                    label="Work Email"
                                    placeholder="name@company.com"
                                    labelPlacement="outside"
                                    variant="bordered"
                                    isDisabled={isLoading}
                                    isInvalid={!!errors.email}
                                    errorMessage={errors.email?.message}
                                    classNames={{
                                        inputWrapper: "border-slate-200 focus-within:border-fb-blue rounded-xl",
                                        label: "text-slate-700 font-bold mb-1"
                                    }}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <Input
                                    {...register("password")}
                                    label="Password"
                                    placeholder="••••••••"
                                    type="password"
                                    labelPlacement="outside"
                                    variant="bordered"
                                    isDisabled={isLoading}
                                    isInvalid={!!errors.password}
                                    errorMessage={errors.password?.message}
                                    classNames={{
                                        inputWrapper: "border-slate-200 focus-within:border-fb-blue rounded-xl",
                                        label: "text-slate-700 font-bold mb-1"
                                    }}
                                />
                                <Input
                                    {...register("rePassword")}
                                    label="Confirm Password"
                                    placeholder="••••••••"
                                    type="password"
                                    labelPlacement="outside"
                                    variant="bordered"
                                    isDisabled={isLoading}
                                    isInvalid={!!errors.rePassword}
                                    errorMessage={errors.rePassword?.message}
                                    classNames={{
                                        inputWrapper: "border-slate-200 focus-within:border-fb-blue rounded-xl",
                                        label: "text-slate-700 font-bold mb-1"
                                    }}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <Input
                                    {...register("dateOfBirth")}
                                    type="date"
                                    label="Date of Birth"
                                    labelPlacement="outside"
                                    variant="bordered"
                                    isDisabled={isLoading}
                                    isInvalid={!!errors.dateOfBirth}
                                    errorMessage={errors.dateOfBirth?.message}
                                    classNames={{
                                        inputWrapper: "border-slate-200 focus-within:border-fb-blue rounded-xl",
                                        label: "text-slate-700 font-bold mb-1"
                                    }}
                                />
                                <div className="flex flex-col">
                                    <label className="text-slate-700 font-bold mb-1 text-sm">Gender</label>
                                    <select
                                        {...register("gender")}
                                        className="w-full h-[40px] px-3 border-2 border-slate-200 rounded-xl outline-none focus:border-fb-blue transition-all bg-transparent text-sm"
                                        disabled={isLoading}
                                    >
                                        <option value="male">Male</option>
                                        <option value="female">Female</option>
                                    </select>
                                    {errors.gender && <p className="text-xs text-danger mt-1">{errors.gender.message}</p>}
                                </div>
                            </div>

                            <p className="text-[11px] text-slate-500 leading-tight py-2">
                                By clicking Sign Up, you agree to our <span className="text-fb-blue font-bold cursor-pointer">Terms</span> and <span className="text-fb-blue font-bold cursor-pointer">Privacy Policy</span>.
                            </p>

                            <Button
                                isLoading={isLoading}
                                type="submit"
                                className="w-full bg-slate-900 text-white font-black py-4 rounded-xl hover:bg-slate-800 transition-all text-lg h-[52px] shadow-lg shadow-slate-200"
                            >
                                Get Started
                            </Button>

                            <div className="text-center pt-4 border-t border-slate-100">
                                <p className="text-slate-500 text-sm font-medium">
                                    Already have an account? <Link to="/signin" className="text-fb-blue font-bold hover:underline">Sign in instead</Link>
                                </p>
                            </div>
                        </form>
                    </div>
                </motion.div>
            </motion.div>
        </div>
    )
}
