/**
 * Backs the account settings view. The "fetch" just reads the already-loaded
 * user from `ApplicationService` (populated once at app bootstrap via
 * `GET /app/policy`) rather than making a new network call.
 */
import {BaseController} from "@/controller/BaseController";
import User from "@/model/user/User";
import {applicationService} from "@/service/ApplicationService";
import {i18n} from "@/plugins/i18n/i18n";
import {AppLabels} from "@/plugins/i18n/AppLabels";

/**
 * Controller of the settings page: loads the signed-in user's profile.
 */
export default class SettingsController extends BaseController<User> {

    /**
     * Creates the controller with the page title used for its error messages.
     */
    public constructor() {
        super(i18n.global.t(AppLabels.SETTINGS));
    }

    /** @returns The already-loaded current user from `ApplicationService`. */
    async fetchData(): Promise<User> {
        return new Promise((resolve, reject) => {
            resolve(applicationService.getUser());
        });
    }

    /** @param data Unused - `getUser()` always reads live from `ApplicationService`. */
    setData(data: User | null): void {
        // DO NOTHING
    }

    /** @returns The current user. */
    public getUser(): User {
        return applicationService.getUser();
    }

}
