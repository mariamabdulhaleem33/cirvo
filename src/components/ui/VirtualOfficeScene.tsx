import officeSceneSrc from "@/assets/images/VirtualOfficeScene.png";

export default function VirtualOfficeScene (){
    return(
        <img
              src={officeSceneSrc}
              alt="Cirvo virtual office"
              className="w-full h-auto object-cover block rounded-3xl shadow-xl"
            />
    );
}
