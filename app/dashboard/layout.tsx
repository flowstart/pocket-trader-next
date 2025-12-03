import BottomNav from '@/components/BottomNav';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div style={{ paddingBottom: '100px' }}>
            {children}
            <BottomNav />
        </div>
    );
}
