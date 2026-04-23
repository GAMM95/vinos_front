import { HttpParams } from "@angular/common/http";

export function buildParams(params?: Record<string, any>): HttpParams {
	let httpParams = new HttpParams();

	if (!params) return httpParams;

	Object.entries(params).forEach(([key, value]) => {
		if (value !== null && value !== undefined) {
			httpParams = httpParams.set(key, String(value));
		}
	});

	return httpParams;
}