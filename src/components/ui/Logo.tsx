import logo from "@/assets/images/Logo.png";

export default function Logo(){
    return(
        <div className="relative z-10 flex justify-start gap-2 items-center">
            <img src={logo} alt="Cirvo Logo" />
            <div className="font-logo text-xl font-semibold">cirvo</div>
        </div>
    );
}