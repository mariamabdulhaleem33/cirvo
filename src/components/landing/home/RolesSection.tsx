import { ROLES_DATA } from "@/constants/landing/LandingHome";
import { useSiteSection } from "@/hooks/queries/useSiteQueries";

export default function RolesSection() {
  const rolesData = useSiteSection("home", "rolesData", ROLES_DATA);

  return (
    <section className="w-full bg-card text-white py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
        <div className="text-center max-w-xl mx-auto space-y-2.5">
          <h2 className="text-2xl sm:text-[2rem] leading-tight font-bold tracking-tight text-white">
            {rolesData.title}
          </h2>
          <p className="text-xs sm:text-sm leading-relaxed text-text-placeholder">
            {rolesData.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {rolesData.roles.map((role) => (
            <div
              key={role.name}
              className="rounded-xl bg-[#1B1F4A] p-5 sm:min-h-42 flex flex-col justify-start space-y-2.5"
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
