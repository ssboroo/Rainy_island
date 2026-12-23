const groups = {
    cinema: "rainy-movie cinema3d reelshort",
    studio: "rainy-explain voice video borodub rainyvid oneliveub studio",
    lab: "rainy-monitor rainy-api-hub llm kuber borosec cipher1 earth-signal carbon-esg chatbot boro-ocr apex-cluster teamsai",
    civic: "songuuli",
    arcade: "ub-delivery-sim morinuraldaan ubdelivery suuder mongolz rainyking rainymine",
    retail: "beauty socialtool rainy-market suhsug",
    clinic: "pharmacy",
    classroom: "teacher openwatch pdf rainyaioffice",
    service: "itsupport ithelpdesk pc-health downloader rainyqr",
    residence: "proptech backhere taro bindrune",
    gallery: "rainy-island rainy-portfolio jisheesite toirog mobile",
} as const;

export function cityVenue(id: string, kind?: string) {
  for(const name of Object.keys(groups) as (keyof typeof groups)[]) {
    if(groups[name].split(" ").includes(id)) return name;
  }
  return kind === "ai" ? "lab" : kind === "game" ? "arcade" : "office";
}
