export class ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;

  constructor(success: boolean, message: string, data?: T) {
    this.success = success;
    this.message = message;
    if (data !== undefined) {
      this.data = data;
    }
  }

  static success<T>(data: T, message = "Success"): ApiResponse<T> {
    return new ApiResponse<T>(true, message, data);
  }

  static error(message = "Something went wrong"): ApiResponse<null> {
    return new ApiResponse<null>(false, message);
  }
}
