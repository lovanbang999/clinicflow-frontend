import { ChatScreen } from '@/features/chat/components/ChatScreen';
import { publicData, type PublicClinic } from '@/lib/api/public-data';

interface ChatLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function ChatLayout({ children, params }: ChatLayoutProps) {
  const clinic = await publicData<PublicClinic>('/public/clinic', (await params).locale, 60);
  return (
    <>
      <ChatScreen phone={clinic?.phone} isOn={clinic?.hasAssistant ?? true} />
      {children}
    </>
  );
}
