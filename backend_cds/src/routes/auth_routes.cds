using {zt} from '../models/ztmodels';

@impl: 'src/api/controllers/auth_controller.js'

service AuthRoutes @(path: '/api/auth') {
    entity user as projection on zt.Users;
    action   register(user : user) returns {};
    action   login(user : user)    returns {};
    function me()                  returns {};
}
