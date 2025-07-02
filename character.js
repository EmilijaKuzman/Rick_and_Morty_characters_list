export class Character {
    constructor(id, name, status, species, gender, image) {
        this.id = id;
        this.name = name;
        this.status = status;
        this.species = species;
        this.gender = gender;
        this.image = image;
        this.container = [];
    }

    drawCharacter(host) {

        this.container = document.createElement("div");
        this.container.className = "characterCard";

        const img = document.createElement("img");
        img.src = this.image;
        img.className = "characterImg";
        this.container.appendChild(img);

        const nameDiv = document.createElement("div");
        nameDiv.className = "characterName";
        nameDiv.textContent = this.name;
        this.container.appendChild(nameDiv);
        host.appendChild(this.container);
    }
}
