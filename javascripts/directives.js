(function() {
    'use strict';
    var myApp = angular.module('tibcoDeployTool');

    /*
     A directive to enable two way binding of file field
     */
    myApp.directive('fileModel', ['$parse', function ($parse) {
        return {
            restrict: 'A',
            controller: function($scope){
                $scope.form = $scope.$parent.form;   
            },
            link: function(scope, element, attrs) {
                var model = $parse(attrs.fileModel);
                var modelSetter = model.assign;
                
                element.bind('change', function(){
                    scope.$apply(function(){
                        modelSetter(scope, element[0].files[0]);

                        /* CODE TO GET CONTENTS OF FILE AND PUT IN SCOPE */
                        var typeRegex = /text.*/;
                        var fileType = element[0].files[0].type;
                        if(scope.uploadObj.inputType == "XML" || fileType.match(typeRegex)){
                            var aReader = new FileReader();
                            aReader.onloadend = function (evt) {
                                scope.uploadXML = aReader.result;
                            } 
                            aReader.readAsText(element[0].files[0]);
                        }
                        /* END OF CODE TO GET CONTENTS OF FILE */
                    });
                });
            }
        };
    }]);

    myApp.directive('prettyprint', function($window) {
        return {
            restrict: 'C',
            replace: true,
            scope:{
                'xml':'=',
                'sso':'=sso',
                'comments':'=comments'
            },
            link: function postLink(scope, element, attrs) {
    
                scope.$watch('xml', function(val) {
                    var x2js = new $window.X2JS();
                    var xmlString = x2js.json2xml_str(val);
                    if(scope.comments){
                        xmlString = scope.comments+xmlString;
                    }
                    element.text(vkbeautify.xml(xmlString, 2));
                }, true);
            }
        };
    });
    
})();