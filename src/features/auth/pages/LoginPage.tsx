
import { useNavigate } from "react-router-dom";
import { LoginForm } from "../components/login-form";
import { BrandLogo } from "@/shared/components/BrandLogo";
import {
  Truck,
  Package,
  MapPin,
  House,
  ArrowLeftRight,
} from "lucide-react";

export default function LoginPage() {
  const nav = useNavigate();

  return (
  <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[1.1fr_1fr]">

      {/* Branding Panel */}
     <aside className="moving-panel relative flex min-h-[300px] flex-col items-center justify-center overflow-hidden bg-brand-navy px-5 pb-8 pt-20 text-brand-cream sm:min-h-[360px] sm:px-8 lg:min-h-screen lg:px-10 lg:py-16">

        <div className="moving-glow glow-one" />
        <div className="moving-glow glow-two" />

        {/* Top Branding */}
       <div className="absolute top-4 flex items-center gap-3 lg:top-10">
  <BrandLogo className="size-14 sm:size-16 lg:size-20" />
</div>
        {/* Animated Scene */}
        <div className="relative z-10 flex w-full max-w-lg flex-col items-center">
          <div className="relative mb-4 flex h-40 w-full items-center justify-center sm:mb-8 sm:h-52 lg:mb-10 lg:h-64">
            <div className="absolute left-[12%] right-[12%] top-1/2 border-t-2 border-dashed border-brand-cyan/40" />

            <div className="absolute left-[8%] top-[35%] animate-float">
              <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-md">
                <House className="size-9 text-brand-cyan" />
              </div>
              <MapPin className="mx-auto mt-2 size-5 text-brand-coral" />
            </div>

            <div className="truck-animation absolute top-[38%] z-20">
              <div className="rounded-2xl border border-white/10 bg-white/10 p-5 shadow-2xl backdrop-blur-xl">
                <Truck className="size-10 text-brand-cyan sm:size-14" />
              </div>
            </div>

            <div className="absolute right-[8%] top-[35%] animate-float-delayed">
              <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-md">
                <House className="size-9 text-brand-coral" />
              </div>
              <MapPin className="mx-auto mt-2 size-5 text-brand-cyan" />
            </div>

            <div className="absolute left-[34%] top-[5%] animate-float">
              <Package className="size-7 text-brand-coral/80" />
            </div>

            <div className="absolute right-[32%] bottom-[5%] animate-float-delayed">
              <Package className="size-8 text-brand-cyan/80" />
            </div>
          </div>

          {/* Brand Message */}
          <div className="animate-content space-y-5 text-center">
            <div className="mx-auto flex size-16 items-center justify-center rounded-2xl border border-brand-cyan/20 bg-brand-cyan/10">
              <ArrowLeftRight className="size-8 text-brand-cyan" />
            </div>

       

          </div>

        </div>

    
      </aside>

      {/* Login */}
<main className="grid min-w-0 place-items-center bg-background px-5 py-10 sm:p-8 lg:min-h-screen lg:p-6">
        <div className="login-animation w-full max-w-sm space-y-6">

          <div className="flex items-center gap-3 lg:hidden">
            <BrandLogo className="size-12" />
          
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-bold">
              تسجيل الدخول
            </h1>
            <p className="text-sm text-muted-foreground">
              أهلاً بعودتك! أدخل بياناتك للوصول إلى لوحة التحكم.
            </p>
          </div>

          <div className="rounded-2xl border border-border/60 bg-card p-6 shadow-xl shadow-black/5">
            <LoginForm
              onSuccess={() => nav("/", { replace: true })}
            />
          </div>

        </div>
      </main>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-13px); }
        }

        @keyframes truckMove {
          0%, 100% { transform: translateX(-12px); }
          50% { transform: translateX(12px); }
        }

        @keyframes appear {
          from {
            opacity: 0;
            transform: translateY(24px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes glow {
          0%, 100% { opacity: .25; transform: scale(1); }
          50% { opacity: .55; transform: scale(1.15); }
        }

        .moving-panel {
          isolation: isolate;
        }

        .animate-float {
          animation: float 4s ease-in-out infinite;
        }

        .animate-float-delayed {
          animation: float 4s ease-in-out infinite;
          animation-delay: 1.5s;
        }

        .truck-animation {
          animation: truckMove 3s ease-in-out infinite;
        }

        .moving-glow {
          position: absolute;
          width: 280px;
          height: 280px;
          border-radius: 50%;
          filter: blur(85px);
          pointer-events: none;
          z-index: -1;
          animation: glow 7s ease-in-out infinite;
        }

        .glow-one {
          background: #35c5d8;
          top: 20%;
          left: -100px;
        }

        .glow-two {
          background: #f27b72;
          bottom: 10%;
          right: -100px;
          animation-delay: 2s;
        }

        .animate-content {
          animation: appear .9s ease-out both;
        }

        .login-animation {
          animation: appear .8s ease-out both;
          animation-delay: .15s;
        }

        @media (prefers-reduced-motion: reduce) {
          .moving-panel *,
          .login-animation {
            animation: none !important;
          }
        }
      `}</style>

    </div>
  );
}
