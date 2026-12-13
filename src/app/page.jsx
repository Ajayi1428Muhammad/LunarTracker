import LunarTracker from "@/app/components/LunarTracker";
import PushPromptModal from "@/app/components/PushPromptModal";

const Page = async () => {
  return (
    <>
      <div className="flex items-center justify-center h-screen p-5">
        <LunarTracker />
      </div>
      <PushPromptModal />
    </>
  );
};

export default Page;
