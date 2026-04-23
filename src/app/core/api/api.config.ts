import { environment } from "../../../environments/environment";

export class ApiConfig {
	static get baseUrl(): string {
		return environment.apiUrl;
	}
}