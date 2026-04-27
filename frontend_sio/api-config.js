(function () {
	var host = window.location.hostname;
	var port = window.location.port;
	var origin = window.location.origin;

	// Permet de forcer la base API depuis la console navigateur:
	// localStorage.setItem('apiBaseUrl', 'http://localhost:8081/api')
	var override = localStorage.getItem('apiBaseUrl');

	var fallbackBase;
	if (host === 'localhost' || host === '127.0.0.1') {
		if (port === '8081') {
			fallbackBase = origin + '/api';
		} else {
			fallbackBase = 'http://localhost:8081/api';
		}
	} else {
		fallbackBase = origin + '/api';
	}

	window.APP_CONFIG = {
		apiBaseUrl: override || fallbackBase
	};
})();