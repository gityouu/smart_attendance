import React, { useEffect, useState } from 'react';
import CheckInHeader from '../components/checkIn/header';
import CheckInLabel from '../components/checkIn/checkInLabel';
import CheckInForm from '../components/checkIn/checkInForm';
import { SuccessOverlay } from '../components/checkIn/successOverlay';
import { ExpiredOverlay } from '../components/checkIn/expiredOverlay';
import { NotFoundOverlay } from '../components/checkIn/notFoundOverlay';
import { FailureOverlay } from '../components/checkIn/failureOverlay';
import { getPublicSessionInfoApi } from '../api/checkInApi';
import { useCheckIn } from "../hooks/checkInHooks";

export default function CheckIn() {
    const [sessionName, setSessionName] = useState<string>('');

    const {
        loading,
        isVerified,
        lifecycle,
        setLifecycle,
        isCorporate,
        audience,
        studentId,
        setStudentId,
        fullName,
        setFullName,
        hardFailure,
        setHardFailure,
        sessionId,
        handleCheckIn
    } = useCheckIn();

    // Initial Guard: Validate session lifecycle
    useEffect(() => {
        if (!sessionId) {
            setLifecycle('not_found');
            return;
        }

        getPublicSessionInfoApi(sessionId)
            .then((res: any) => {
                const data = res.data || res;
                setSessionName(data.name || (isCorporate ? 'Live Meeting' : 'Live Class'));

                if (data.lifecycle_state === 'completed' || data.status === 'completed') {
                    setLifecycle('completed');
                } else if (data.lifecycle_state === 'expired' || !data.is_active) {
                    setLifecycle('expired');
                } else {
                    setLifecycle('active');
                }
            })
            .catch(() => {
                setLifecycle('not_found');
            });
    }, [sessionId, isCorporate]);

    // 1. Hard anti-proxy or capacity failure
    if (hardFailure) {
        return (
            <FailureOverlay
                type={hardFailure}
                course={sessionName}
                onReset={hardFailure === 'device_collision' ? undefined : () => setHardFailure(null)}
            />
        );
    }

    // 2. Verified success
    if (isVerified) {
        return <SuccessOverlay course={sessionName || (isCorporate ? 'this meeting' : 'this session')} />;
    }

    // 3. Invalid link
    if (lifecycle === 'not_found') {
        return <NotFoundOverlay />;
    }

    // 4. Session expired / closed by host
    if (lifecycle === 'expired' || lifecycle === 'completed') {
        return <ExpiredOverlay sessionName={sessionName} lifecycleState={lifecycle} />;
    }

    // 5. Active form
    return (
        <div className="bg-surface dark:bg-neutral-950 text-on-surface dark:text-neutral-100 font-body min-h-screen flex flex-col transition-colors duration-200">
            <CheckInHeader />
            <main className="flex-1 w-full max-w-md mx-auto pt-20 px-6 pb-32">
                <CheckInLabel sessionName={sessionName} />

                <form onSubmit={handleCheckIn}>
                    <CheckInForm
                        audience={audience}
                        studentId={studentId}
                        fullName={fullName}
                        onStudentIdChange={setStudentId}
                        onFullNameChange={setFullName}
                    />

                    <section className="mt-8">
                        <button
                            type="submit"
                            disabled={loading || lifecycle !== 'active'}
                            className="w-full h-14 bg-blue-600 hover:bg-blue-500 active:scale-[0.99] text-white rounded-xl font-bold text-base disabled:opacity-50 transition-all shadow-md flex items-center justify-center"
                        >
                            {loading ? 'Verifying Presence...' : (isCorporate ? 'Check In to Meeting' : 'Check In')}
                        </button>
                    </section>
                </form>
            </main>
        </div>
    );
}
