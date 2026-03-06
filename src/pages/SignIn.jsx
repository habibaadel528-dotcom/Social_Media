import React, { useState, useContext } from 'react'
import { Input, Button, Alert } from "@heroui/react";
import { useForm } from 'react-hook-form';
import { regex } from '../Validation/regex';
import * as zod from "zod";
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/authcontext';
import { apiServices } from '../Services/api';
import { motion, AnimatePresence } from 'framer-motion';

export default function SignIn() {
    const { saveUserData } = useContext(AuthContext);
    const [isLoading, setIsLoading] = useState(false)
    const [errMsg, setErrMsg] = useState("")
    const navigate = useNavigate()

    const schema = zod.object({
        email: zod.string()
            .nonempty("Email is required")
            .regex(regex.email, "Enter valid Email"),
        password: zod.string()
            .nonempty("Password is required")
    })

    const { handleSubmit, register, formState: { errors } } = useForm({
        resolver: zodResolver(schema)
    })

    async function signIn(loginData) {
        setIsLoading(true)
        setErrMsg("")
        try {
            const { data } = await apiServices.signIn(loginData)
            saveUserData(data.token, data.user._id, data.user);
            navigate("/")
        } catch (error) {
            setErrMsg(error.response?.data?.error || "Invalid email or password");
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
                        <h1 className="text-7xl font-black tracking-tighter mb-4 bg-gradient-to-r from-white via-white/90 to-fb-blue bg-clip-text text-transparent">
                            LinkedPosts
                        </h1>
                        <p className="text-2xl text-slate-400 font-medium leading-relaxed max-w-[480px]">
                            Experience the next generation of social connection. Minimalist, fast, and professional.
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-2 gap-4 mt-4">
                        {[
                            { label: "Connect", icon: "M12 4.354l1.1 3.39h3.563l-2.883 2.095 1.1 3.39-2.88-2.095-2.883 2.095 1.1-3.39-2.883-2.095h3.563z" },
                            { label: "Share", icon: "M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 100-5.368 3 3 0 000 5.368zm0 9.368a3 3 0 100 5.368 3 3 0 000-5.368z" },
                            { label: "Protect", icon: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" },
                            { label: "Grow", icon: "M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" }
                        ].map((item, i) => (
                            <motion.div
                                key={item.label}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.5 + (i * 0.1) }}
                                className="bg-white/5 backdrop-blur-md border border-white/10 p-4 rounded-2xl flex items-center gap-3"
                            >
                                <div className="w-10 h-10 rounded-xl bg-fb-blue/20 flex items-center justify-center">
                                    <svg className="w-5 h-5 text-fb-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                                        <path d={item.icon} strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </div>
                                <span className="font-bold text-slate-300">{item.label}</span>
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
                    <div className="bg-white rounded-[2.5rem] shadow-2xl p-8 sm:p-12 w-full max-w-[480px] relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-8 opacity-[0.03]">
                            <svg width="120" height="120" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" /></svg>
                        </div>

                        <div className="mb-10">
                            <h2 className="text-3xl font-black text-slate-900 mb-2">Welcome Back</h2>
                            <p className="text-slate-500 font-medium">Log in to your professional account</p>
                        </div>

                        <form onSubmit={handleSubmit(signIn)} className="space-y-6">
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

                            <div className="space-y-4">
                                <Input
                                    {...register("email")}
                                    label="Email Professional"
                                    placeholder="name@company.com"
                                    labelPlacement="outside"
                                    size="lg"
                                    variant="bordered"
                                    isDisabled={isLoading}
                                    isInvalid={!!errors.email}
                                    errorMessage={errors.email?.message}
                                    classNames={{
                                        inputWrapper: "h-[56px] border-slate-200 focus-within:border-fb-blue group-data-[focus=true]:border-fb-blue rounded-xl",
                                        label: "text-slate-700 font-bold mb-1",
                                        input: "text-base"
                                    }}
                                />

                                <Input
                                    {...register("password")}
                                    label="Password"
                                    placeholder="••••••••"
                                    labelPlacement="outside"
                                    size="lg"
                                    variant="bordered"
                                    type="password"
                                    isDisabled={isLoading}
                                    isInvalid={!!errors.password}
                                    errorMessage={errors.password?.message}
                                    classNames={{
                                        inputWrapper: "h-[56px] border-slate-200 focus-within:border-fb-blue group-data-[focus=true]:border-fb-blue rounded-xl",
                                        label: "text-slate-700 font-bold mb-1",
                                        input: "text-base"
                                    }}
                                />
                            </div>

                            <div className="flex justify-end">
                                <Link to="/forgot-password" title="Coming Soon" className="text-fb-blue text-sm font-bold hover:underline transition-all">
                                    Forgot Password?
                                </Link>
                            </div>

                            <Button
                                isLoading={isLoading}
                                type="submit"
                                className="w-full bg-slate-900 text-white font-black py-4 rounded-xl hover:bg-slate-800 transition-all text-lg h-[56px] shadow-lg shadow-slate-200"
                            >
                                Sign in to Platform
                            </Button>

                            <div className="relative flex items-center py-2">
                                <div className="flex-grow border-t border-slate-100"></div>
                                <span className="flex-shrink mx-4 text-slate-400 text-xs font-bold uppercase tracking-widest">Or continue with</span>
                                <div className="flex-grow border-t border-slate-100"></div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <Button
                                    variant="bordered"
                                    className="border-slate-200 font-bold h-12 rounded-xl hover:bg-slate-50"
                                    startContent={
                                        <svg width="18" height="18" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" /><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-1 .67-2.28 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" /><path d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84z" fill="#FBBC05" /><path d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" /></svg>
                                    }
                                >
                                    Google
                                </Button>
                                <Button
                                    variant="bordered"
                                    className="border-slate-200 font-bold h-12 rounded-xl hover:bg-slate-50"
                                    startContent={<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" /></svg>}
                                >
                                    GitHub
                                </Button>
                            </div>

                            <p className="text-center text-slate-500 text-sm font-medium pt-2">
                                New to our platform? <Link to="/signup" className="text-fb-blue font-bold hover:underline">Create an account</Link>
                            </p>
                        </form>
                    </div>
                </motion.div>
            </motion.div>
        </div>
    )
}

