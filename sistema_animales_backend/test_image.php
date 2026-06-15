<?php
require 'vendor/autoload.php';
$manager = new \Intervention\Image\ImageManager(new \Intervention\Image\Drivers\Gd\Driver());
$image = $manager->createImage(400, 400);
$encoded = $image->encodeUsingFileExtension('jpg', 70);
echo method_exists($encoded, 'toString') ? 'SUCCESS_TOSTRING' : 'NO_TOSTRING';
