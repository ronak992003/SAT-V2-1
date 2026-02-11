import React from 'react';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/app/components/ui/alert-dialog';

interface ConfirmDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    description: string;
    confirmText?: string;
    cancelText?: string;
    onConfirm: () => void;
    variant?: 'default' | 'destructive';
    loading?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
    open,
    onOpenChange,
    title,
    description,
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    onConfirm,
    variant = 'default',
    loading = false,
}) => {
    const handleConfirm = () => {
        onConfirm();
        onOpenChange(false);
    };

    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>{title}</AlertDialogTitle>
                    <AlertDialogDescription>{description}</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={loading}>{cancelText}</AlertDialogCancel>
                    <AlertDialogAction
                        onClick={handleConfirm}
                        disabled={loading}
                        className={
                            variant === 'destructive'
                                ? 'bg-red-600 hover:bg-red-700 focus:ring-red-600'
                                : ''
                        }
                    >
                        {loading ? 'Processing...' : confirmText}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
};

// Hook for easier usage
export const useConfirmDialog = () => {
    const [isOpen, setIsOpen] = React.useState(false);
    const [config, setConfig] = React.useState<{
        title: string;
        description: string;
        onConfirm: () => void;
        variant?: 'default' | 'destructive';
    } | null>(null);

    const confirm = (
        title: string,
        description: string,
        onConfirm: () => void,
        variant: 'default' | 'destructive' = 'default'
    ) => {
        setConfig({ title, description, onConfirm, variant });
        setIsOpen(true);
    };

    const ConfirmDialogComponent = config ? (
        <ConfirmDialog
            open={isOpen}
            onOpenChange={setIsOpen}
            title={config.title}
            description={config.description}
            onConfirm={config.onConfirm}
            variant={config.variant}
        />
    ) : null;

    return { confirm, ConfirmDialogComponent };
};
