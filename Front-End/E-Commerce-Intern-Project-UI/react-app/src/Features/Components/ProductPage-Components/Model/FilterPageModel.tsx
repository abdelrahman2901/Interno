export class FilterPageModel {
  CategoryID: string | undefined = undefined;
  SubCategoryID: string | undefined = undefined;
  SizeID: string | undefined = undefined;
  ColorID: string | undefined = undefined;
  Price: number = 0;
  Sort: string = "";
  PageSize: number = 12;
}
