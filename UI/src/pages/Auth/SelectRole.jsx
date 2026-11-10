import React from "react";
import {
  Building2,
  Stethoscope,
  Pill,
  UserRound,
  ArrowRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const roles = [
  {
    title: "Patient",
    description:
      "Find hospitals, consult verified specialist doctors, book OPD tokens, and track live queues.",
    icon: UserRound,
    color: "from-blue-500 to-indigo-600",
    route: "/signup/patient",
  },
  {
    title: "Hospital Admin",
    description:
      "Manage doctors, appointments, departments, and hospital operations.",
    icon: Building2,
    color: "from-cyan-500 to-blue-600",
    route: "/signup/hospital",
  },
  {
    title: "Doctor",
    description:
      "Access your patients, appointments, and prescriptions.",
    icon: Stethoscope,
    color: "from-violet-500 to-purple-600",
    route: "/login",
    loginOnly: true,
  },
  {
    title: "Medical Shop",
    description:
      "Manage medicines, inventory, availability, and orders.",
    icon: Pill,
    color: "from-emerald-500 to-green-600",
    route: "/signup/pharmacy",
  },
];

const SelectRole = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0B1020] relative overflow-hidden flex items-center justify-center px-6 py-12 bg-gradient-to-b from-[#00091E] to-[#000000]">
      {/* Background Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 h-[500px] w-[500px] rounded-full bg-cyan-500/20 blur-[120px]" />
      <div className="absolute bottom-0 right-0 h-[350px] w-[350px] rounded-full bg-violet-500/20 blur-[120px]" />

      <div className="relative z-10 w-full max-w-7xl">
        {/* Heading */}
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-6xl font-bold text-white mb-6">
            Join <span className="text-cyan-400">MediReach</span>
          </h1>

          <p className="text-slate-300 text-base sm:text-xl max-w-2xl mx-auto leading-relaxed">
            Empowering healthcare providers, patients, and pharmacies with a unified platform for appointments, live OPD queue tracking, and connected medical care.
          </p>
        </div>

        {/* Cards Grid: 4 Roles */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {roles.map((role, index) => {
            const Icon = role.icon;

            return (
              <button
                key={index}
                onClick={() => navigate(role.route)}
                className="group text-left relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 sm:p-7 transition-all duration-300 hover:-translate-y-2 hover:border-cyan-400/50 hover:shadow-[0_0_40px_rgba(34,211,238,0.15)] flex flex-col justify-between"
              >
                {/* Gradient Circle */}
                <div
                  className={`absolute top-0 right-0 h-36 w-36 bg-gradient-to-br ${role.color} opacity-20 blur-3xl`}
                />

                <div>
                  {/* Icon */}
                  <div
                    className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${role.color} flex items-center justify-center mb-5 shadow-lg`}
                  >
                    <Icon className="w-7 h-7 text-white" />
                  </div>

                  {/* Title & Badge */}
                  <div className="flex items-center gap-2 mb-2">
                    <h2 className="text-xl font-semibold text-white">
                      {role.title}
                    </h2>

                    {role.loginOnly && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30">
                        Login Only
                      </span>
                    )}
                  </div>

                  {/* Description */}
                  <p className="text-slate-400 text-xs sm:text-sm leading-relaxed mb-6">
                    {role.description}
                  </p>
                </div>

                {/* Arrow */}
                <div className="flex items-center text-cyan-400 text-xs sm:text-sm font-medium group-hover:translate-x-1 transition-transform">
                  <span>{role.loginOnly ? "Sign in to account" : "Get started"}</span>
                  <ArrowRight className="w-4 h-4 ml-2" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Bottom Login Link */}
        <div className="mt-12 text-center text-sm text-slate-400">
          Already have an account?{" "}
          <button
            onClick={() => navigate("/login")}
            className="text-cyan-400 hover:underline font-semibold"
          >
            Sign in
          </button>
        </div>
      </div>
    </div>
  );
};

export default SelectRole;
