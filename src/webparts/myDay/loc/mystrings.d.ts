declare interface IMyDayWebPartStrings {
  PropertyPaneDescription: string;
  BasicGroupName: string;
  TitleFieldLabel: string;
}

declare module 'MyDayWebPartStrings' {
  const strings: IMyDayWebPartStrings;
  export = strings;
}
