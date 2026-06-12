
'use client';

import { usePos } from '@/hooks/usePos';
import { PrintPreviewModal } from './PrintPreviewModal';
import { useEffect } from 'react';

export const PrintManager = () => {
    const { printJobs = [], consumePrintJob } = usePos();
    // Sécurité contre undefined pour éviter de geler l'UI
    const currentJob = (printJobs && printJobs.length > 0) ? printJobs[0] : null;

    useEffect(() => {
        if (currentJob) {
            const handleAfterPrint = () => {
                consumePrintJob();
                window.removeEventListener('afterprint', handleAfterPrint);
            };
            window.addEventListener('afterprint', handleAfterPrint);
            
            const timer = setTimeout(() => {
                window.print();
            }, 1000);

            return () => {
                clearTimeout(timer);
                window.removeEventListener('afterprint', handleAfterPrint);
            };
        }
    }, [currentJob, consumePrintJob]);


    if (!currentJob) {
        return null;
    }

    return (
        <PrintPreviewModal
            isOpen={true}
            type={currentJob}
            onClose={consumePrintJob}
        />
    );
};
