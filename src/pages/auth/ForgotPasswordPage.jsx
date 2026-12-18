import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound, ArrowLeft, CheckCircle2, ShieldCheck, AlertCircle } from 'lucide-react';
import { apiClient } from '../../services/apiClient';

export const ForgotPasswordPage = () => {
    const [step, setStep] = useState(1); // 1: Email, 2: OTP & New Password, 3: Success
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [demoOtp, setDemoOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [resetToken, setResetToken] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [infoMessage, setInfoMessage] = useState('');

    const handleRequestOtp = async (e) => {
        e.preventDefault();
        setError('');
        if (!email.trim() || !email.includes('@')) {
            setError('Please enter a valid registered institutional email address.');
            return;
        }

        setLoading(true);
        try {
            const res = await apiClient.post('/auth/forgot-password', { email: email.trim().toLowerCase() });
            if (res.success && res.data) {
                if (res.data.demoOtp) {
                    setDemoOtp(res.data.demoOtp);
                    setOtp(res.data.demoOtp); // Pre-fill for one-click developer testing
                }
                setInfoMessage(res.message || 'Verification challenge generated.');
                setStep(2);
            } else {
                setError(res.message || 'Unable to generate reset challenge.');
            }
        } catch (err) {
            setError(err.message || 'Failed to request reset OTP. Please check your email.');
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setError('');

        if (!otp.trim() || otp.trim().length !== 6) {
            setError('Please enter the 6-digit numeric verification code.');
            return;
        }

        if (!newPassword || newPassword.length < 6) {
            setError('New password must be at least 6 characters.');
            return;
        }

        if (newPassword !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        setLoading(true);
        try {
            // Step 2a: Verify OTP to obtain reset token
            const verifyRes = await apiClient.post('/auth/verify-reset-otp', {
                email: email.trim().toLowerCase(),
                otp: otp.trim()
            });

            const token = verifyRes.data?.resetToken;
            if (!token) {
                throw new Error('Verification failed. Invalid or expired OTP.');
            }

            // Step 2b: Reset password with token
            const resetRes = await apiClient.post('/auth/reset-password', {
                email: email.trim().toLowerCase(),
                resetToken: token,
                newPassword
            });

            if (resetRes.success) {
                setStep(3);
            } else {
                setError(resetRes.message || 'Failed to reset password.');
            }
        } catch (err) {
            setError(err.message || 'Password reset failed.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#F7F6F2] py-12 px-4 flex flex-col justify-center items-center">
            <div className="max-w-md w-full bg-white border border-[#E1E5E2] rounded-xl p-6 sm:p-8 shadow-xs">
                {/* Header */}
                <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[#E1E5E2]">
                    <div className="p-2.5 rounded-lg bg-[#E5EEE8] text-[#387A70]">
                        <KeyRound className="w-6 h-6" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-[#182B32]">
                            Password Recovery
                        </h1>
                        <p className="text-xs text-[#697780]">
                            Campus Placement Coordination Portal
                        </p>
                    </div>
                </div>

                {error && (
                    <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                {/* Step 1: Request OTP */}
                {step === 1 && (
                    <form onSubmit={handleRequestOtp} className="space-y-4 text-xs">
                        <p className="text-[#697780] leading-relaxed">
                            Enter your registered institutional email address. You will receive an official password recovery authorization token.
                        </p>

                        <div>
                            <label className="block font-semibold text-[#182B32] mb-1">
                                Institutional Email *
                            </label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                placeholder="aarav.sharma@mitaoe.ac.in"
                                className="w-full px-3 py-2 bg-[#F7F6F2] border border-[#E1E5E2] rounded-md focus:bg-white focus:outline-hidden focus:border-[#387A70]"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-2.5 bg-[#387A70] hover:bg-[#2D635B] text-white font-semibold rounded-md shadow-xs transition-colors disabled:opacity-50 cursor-pointer"
                        >
                            {loading ? 'Generating Code...' : 'Request Password Reset Token'}
                        </button>

                        <div className="text-center pt-2">
                            <Link to="/login" className="text-[#387A70] font-semibold hover:underline inline-flex items-center gap-1">
                                <ArrowLeft className="w-3.5 h-3.5" />
                                <span>Back to Sign In</span>
                            </Link>
                        </div>
                    </form>
                )}

                {/* Step 2: Enter OTP & New Password */}
                {step === 2 && (
                    <form onSubmit={handleResetPassword} className="space-y-4 text-xs">
                        {demoOtp && (
                            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-900">
                                <div className="flex items-center gap-1.5 font-bold mb-1">
                                    <ShieldCheck className="w-4 h-4 text-amber-700" />
                                    <span>Demo OTP — Email Delivery Not Connected</span>
                                </div>
                                <p className="text-[11px] text-amber-800">
                                    Your authorization code is: <strong className="font-mono text-xs px-1.5 py-0.5 bg-amber-100 rounded text-amber-950">{demoOtp}</strong> (Valid for 5 minutes, max 5 attempts)
                                </p>
                            </div>
                        )}

                        <div>
                            <label className="block font-semibold text-[#182B32] mb-1">
                                6-Digit Verification Code *
                            </label>
                            <input
                                type="text"
                                required
                                maxLength={6}
                                value={otp}
                                onChange={e => setOtp(e.target.value)}
                                placeholder="835295"
                                className="w-full px-3 py-2 bg-[#F7F6F2] border border-[#E1E5E2] rounded-md font-mono text-center tracking-widest text-sm font-bold focus:bg-white focus:outline-hidden focus:border-[#387A70]"
                            />
                        </div>

                        <div>
                            <label className="block font-semibold text-[#182B32] mb-1">
                                New Password *
                            </label>
                            <input
                                type="password"
                                required
                                value={newPassword}
                                onChange={e => setNewPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full px-3 py-2 bg-[#F7F6F2] border border-[#E1E5E2] rounded-md focus:bg-white focus:outline-hidden focus:border-[#387A70]"
                            />
                        </div>

                        <div>
                            <label className="block font-semibold text-[#182B32] mb-1">
                                Confirm New Password *
                            </label>
                            <input
                                type="password"
                                required
                                value={confirmPassword}
                                onChange={e => setConfirmPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full px-3 py-2 bg-[#F7F6F2] border border-[#E1E5E2] rounded-md focus:bg-white focus:outline-hidden focus:border-[#387A70]"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-2.5 bg-[#387A70] hover:bg-[#2D635B] text-white font-semibold rounded-md shadow-xs transition-colors disabled:opacity-50 cursor-pointer"
                        >
                            {loading ? 'Updating Credentials...' : 'Save New Password'}
                        </button>

                        <div className="flex items-center justify-between pt-2">
                            <button
                                type="button"
                                onClick={() => setStep(1)}
                                className="text-slate-600 hover:text-slate-900 inline-flex items-center gap-1 cursor-pointer"
                            >
                                <ArrowLeft className="w-3.5 h-3.5" />
                                <span>Change Email</span>
                            </button>
                            <Link to="/login" className="text-[#387A70] font-semibold hover:underline">
                                Return to Sign In
                            </Link>
                        </div>
                    </form>
                )}

                {/* Step 3: Success Screen */}
                {step === 3 && (
                    <div className="space-y-4 text-xs text-center py-4">
                        <div className="w-12 h-12 rounded-full bg-[#DCFCE7] text-[#2E7D32] flex items-center justify-center mx-auto">
                            <CheckCircle2 className="w-6 h-6" />
                        </div>
                        <h2 className="text-sm font-bold text-[#182B32]">Password Successfully Reset</h2>
                        <p className="text-[#697780] leading-relaxed">
                            Your password has been updated in the institutional database. You can now sign in using your new credentials.
                        </p>
                        <div className="pt-4">
                            <Link
                                to="/login"
                                className="px-5 py-2.5 bg-[#387A70] text-white text-xs font-semibold rounded-md shadow-xs hover:bg-[#2D635B] transition-colors inline-block"
                            >
                                Proceed to Sign In
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
