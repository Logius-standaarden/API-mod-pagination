import { processRuleBlocks, initializeHighlightJSYaml, fetchLinterConfiguration, highlightLinterCode } from "https://logius-standaarden.github.io/publicatie/respec/plugins/adr.mjs";
import { loadRespecWithConfiguration } from "https://logius-standaarden.github.io/publicatie/respec/organisation-config.mjs";

loadRespecWithConfiguration({
  pubDomain: "api",
  shortName: "mod-pagination",
  specType: "HR",
  specStatus: "WV",
  publishVersion: [],
  previousPublishVersion: [],
  spellcheck: false,
  editors: [
      {
        "company" : "Logius",
        "companyURL" : "https://www.logius.nl",
        "name" : "Alexander Green"
      },
      {
        "company" : "Logius",
        "companyURL" : "https://www.logius.nl",
        "name" : "Tim van der Lippe"
      }
    ],
  authors: [{
    name: "Alexander Green",
    company: "Logius",
    companyURL: "https://www.logius.nl",
  },],
  github: "https://github.com/Logius-standaarden/API-mod-pagination",
  preProcess: [
    initializeHighlightJSYaml,
    fetchLinterConfiguration,
  ],
  postProcess: [
    highlightLinterCode,
    processRuleBlocks,
  ],
});
