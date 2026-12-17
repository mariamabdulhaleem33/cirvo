// import { ROLES_DATA } from "@/constants/Landing";

// export default function RolesSection() {
//   return (
//     <section className="w-full bg-card text-white py-16">
//       <div className="max-w-7xl mx-auto px-8 space-y-10">
//         <div className="text-center max-w-2xl mx-auto space-y-2.5">
//           <h2 className="text-3xl font-bold tracking-tight">
//             {ROLES_DATA.title}
//           </h2>
//           <p className="text-sm text-text-ink-light">{ROLES_DATA.subtitle}</p>
//         </div>

//         <div className="grid grid-cols-5 gap-4">
//           {ROLES_DATA.roles.map((role) => (
//             <div
//               key={role.name}
//               className="flex flex-col justify-start items-start rounded-2xl bg-white/8 border border-white/12  px-4 pb-10 pt-5 space-y-2"
//             >
//               <h3 className="text-sm font-semibold text-white">{role.name}</h3>
//               <p className="text-xs leading-relaxed text-white/70">
//                 {role.description}
//               </p>
//             </div>
//           ))}
//         </div>
//       </div>
//     </section>
//   );
// }

import { ROLES_DATA } from "@/constants/landing/LandingHome";

export default function RolesSection() {
  return (
    <section className="w-full bg-card text-white py-20">
      <div className="max-w-7xl mx-auto px-8 space-y-12">
        <div className="text-center max-w-xl mx-auto space-y-2.5">
          <h2 className="text-[2rem] leading-tight font-bold tracking-tight text-white">
            {ROLES_DATA.title}
          </h2>
          <p className="text-xs sm:text-sm leading-relaxed text-text-placeholder">
            {ROLES_DATA.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-5 gap-4">
          {ROLES_DATA.roles.map((role) => (
            <div
              key={role.name}
              className="rounded-xl bg-[#1B1F4A] p-5 min-h-42 flex flex-col justify-start space-y-2.5"
            >
              <h3 className="text-sm font-semibold text-white">{role.name}</h3>
              <p className="text-[11px] leading-relaxed text-[#c6c9de]">
                {role.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
